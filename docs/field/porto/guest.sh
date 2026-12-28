#!/bin/bash
# Runs only on the disposable Debian VM, with its own K3s and no host configuration.
set -Eeuo pipefail
test -e /mnt/porto/porto-seed
exec >/dev/ttyS1 2>&1
export PATH=/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin
trap 'echo PORTO_VM_ERROR line=$LINENO; poweroff -f' ERR
echo PORTO_BOOT
cd /mnt/porto
install -m755 k3s /usr/local/bin/k3s
mkdir -p /var/lib/rancher/k3s/agent/images
cp k3s-airgap-images-amd64.tar.zst /var/lib/rancher/k3s/agent/images/
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
auth=()
if test -f issuer.py; then
  python3 issuer.py serve >/tmp/issuer.log 2>&1 &
  auth=(
    --kube-apiserver-arg=oidc-issuer-url=https://127.0.0.1:17443
    --kube-apiserver-arg=oidc-client-id=porto-k3s
    --kube-apiserver-arg=oidc-ca-file=/mnt/porto/issuer.pem
    --kube-apiserver-arg=oidc-username-prefix=oidc:
    --kube-apiserver-arg=oidc-groups-claim=groups
    --kube-apiserver-arg=oidc-groups-prefix=oidc:
  )
fi
k3s server "${auth[@]}" --disable=traefik,servicelb,metrics-server,local-storage,coredns --disable-network-policy --write-kubeconfig-mode=600 >/tmp/k3s.log 2>&1 &
k(){ k3s kubectl "$@"; }
for i in $(seq 1 90); do
  if k get nodes --no-headers 2>/dev/null | grep -qw Ready; then break; fi
  sleep 1
done
k get nodes
k wait --for=condition=Ready node --all --timeout=40s
k3s ctr -n k8s.io images import --no-unpack image.tar
k create namespace porto
payload=batch.parquet
if test -f bank.csv; then payload=bank.csv; fi
k -n porto create configmap batch --from-file="$payload" --from-file=bad.sha256 --from-file=good.sha256
result=$(k auth can-i get secrets -n porto --as=system:serviceaccount:porto:default || test "$?" = 1)
test "$result" = no
if test -f issuer.py; then
  k create -f access.yaml
  python3 issuer.py probe
fi
for stage in bad good; do
  sed "s/JOB_NAME/test-$stage/g;s/EXPECTED/$stage/g" job.yaml | k create -f -
  condition=Complete
  if [ "$stage" = bad ]; then condition=Failed; fi
  if ! k -n porto wait --for=condition=$condition job/test-$stage --timeout=85s; then
    k -n porto get events
    false
  fi
  k -n porto logs job/test-$stage >"/tmp/$stage.log"
  cat "/tmp/$stage.log"
done
grep -qx FILE_REJECTED /tmp/bad.log
grep -qx FILE_VERIFIED /tmp/good.log
echo "PORTO_VM_OK $(cut -d ' ' -f 1 good.sha256)"
sync
poweroff -f
