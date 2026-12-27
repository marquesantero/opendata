FROM python:3.12-slim@sha256:df5f432ededef71dda688441d1e57f631b2427541ac6cce5cf65da41745d3f76
ENV PYTHONDONTWRITEBYTECODE=1
WORKDIR /lab
COPY --chmod=644 job.py ingest.py ./
USER 10001:10001
ENTRYPOINT ["python", "job.py"]
CMD ["status"]
