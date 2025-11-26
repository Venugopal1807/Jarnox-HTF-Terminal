FROM python:3.9

WORKDIR /app

# Copy Backend
COPY backend/requirements.txt .
RUN pip install -r requirements.txt
COPY backend/ .

# Expose API Port
EXPOSE 8000

# Run FastAPI
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]