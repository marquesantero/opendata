"""Create an ephemeral OIDC test fixture. No account, provider or key from the host."""

import datetime as dt
import ipaddress
import json
from pathlib import Path
import shutil

import jwt
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa

ISSUER = "https://127.0.0.1:17443"


def prepare(seed):
    now = dt.datetime.now(dt.timezone.utc)
    tls = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    subject = x509.Name(
        [x509.NameAttribute(x509.NameOID.COMMON_NAME, "Porto lab issuer")]
    )
    cert = (
        x509.CertificateBuilder()
        .subject_name(subject)
        .issuer_name(subject)
        .public_key(tls.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(now - dt.timedelta(minutes=5))
        .not_valid_after(now + dt.timedelta(hours=1))
        .add_extension(
            x509.SubjectAlternativeName(
                [x509.IPAddress(ipaddress.ip_address("127.0.0.1"))]
            ),
            False,
        )
        .add_extension(x509.BasicConstraints(ca=True, path_length=0), True)
        .sign(tls, hashes.SHA256())
    )
    (seed / "issuer.pem").write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    (seed / "tls.key").write_bytes(
        tls.private_bytes(
            serialization.Encoding.PEM,
            serialization.PrivateFormat.PKCS8,
            serialization.NoEncryption(),
        )
    )

    signing = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    key = json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(signing.public_key()))
    key.update(kid="porto-fixture", use="sig", alg="RS256")
    (seed / "jwks.json").write_text(json.dumps({"keys": [key]}))
    (seed / "discovery.json").write_text(
        json.dumps(
            dict(
                issuer=ISSUER,
                jwks_uri=ISSUER + "/keys",
                id_token_signing_alg_values_supported=["RS256"],
            )
        )
    )
    for name, audience, group in [
        ("reader", "porto-k3s", "finance"),
        ("visitor", "porto-k3s", "visitors"),
        ("other-app", "porto-dashboard", "finance"),
    ]:
        claims = dict(
            iss=ISSUER,
            sub=name,
            aud=audience,
            groups=[group],
            iat=now,
            exp=now + dt.timedelta(minutes=15),
        )
        (seed / (name + ".jwt")).write_text(
            jwt.encode(claims, signing, algorithm="RS256", headers={"kid": key["kid"]})
        )
    for filename in ("issuer.py", "access.yaml"):
        shutil.copy(Path(__file__).with_name(filename), seed / filename)
