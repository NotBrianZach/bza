FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PIP_NO_CACHE_DIR=1
# Keep HuggingFace model cache inside the image layer when NOUGAT_PRELOAD=1.
ENV HF_HOME=/app/.hf_cache

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    git \
    curl \
    libgl1 \
    libglib2.0-0 \
    poppler-utils \
    tesseract-ocr \
  && rm -rf /var/lib/apt/lists/*

COPY requirements.txt ./requirements.txt
RUN pip install --upgrade pip && pip install -r requirements.txt

# nougat-ocr cannot run on the transformers version marker-pdf needs. This older copy
# is put on PYTHONPATH for the nougat subprocess only (app/nougat_adapter.py).
RUN pip install --no-deps --target /opt/nougat-libs transformers==4.38.2 tokenizers==0.15.2 huggingface_hub==0.25.2

# Optional: pre-download Nougat model so cold starts don't need network access.
# Build with: docker build --build-arg NOUGAT_PRELOAD=1 ...
# This adds ~1.4 GB to the image.
ARG NOUGAT_PRELOAD=0
RUN if [ "$NOUGAT_PRELOAD" = "1" ]; then \
      python -c "from nougat import NougatModel; NougatModel.from_pretrained('facebook/nougat-base')"; \
    fi

COPY app ./app

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8080}"]
