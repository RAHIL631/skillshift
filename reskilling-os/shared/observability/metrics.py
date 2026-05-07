from prometheus_client import Counter, Histogram, Gauge, generate_latest, CONTENT_TYPE_LATEST
from starlette.responses import Response
from fastapi import Request
import time

# Standard HTTP Metrics
HTTP_REQUESTS_TOTAL = Counter(
    'http_requests_total', 'Total number of HTTP requests',
    ['method', 'endpoint', 'status_code', 'service']
)

HTTP_REQUEST_DURATION_SECONDS = Histogram(
    'http_request_duration_seconds', 'HTTP request duration in seconds',
    ['method', 'endpoint', 'service']
)

ACTIVE_REQUESTS = Gauge(
    'active_requests', 'Number of active requests',
    ['service']
)

# Custom Business Metrics
ASSESSMENTS_COMPLETED = Counter(
    'assessments_completed_total', 'Total number of assessments completed',
    ['service']
)

PATHS_GENERATED = Counter(
    'paths_generated_total', 'Total number of learning paths generated',
    ['service']
)

CERTIFICATES_ISSUED = Counter(
    'certificates_issued_total', 'Total number of certificates issued',
    ['service']
)

KAFKA_EVENTS_PUBLISHED = Counter(
    'kafka_events_published_total', 'Total number of Kafka events published',
    ['event_type', 'service']
)

def metrics_middleware(service_name: str):
    async def middleware(request: Request, call_next):
        method = request.method
        endpoint = request.url.path
        
        ACTIVE_REQUESTS.labels(service=service_name).inc()
        start_time = time.time()
        
        try:
            response = await call_next(request)
            status_code = response.status_code
            return response
        except Exception as e:
            status_code = 500
            raise e
        finally:
            duration = time.time() - start_time
            HTTP_REQUESTS_TOTAL.labels(
                method=method, endpoint=endpoint, 
                status_code=status_code, service=service_name
            ).inc()
            HTTP_REQUEST_DURATION_SECONDS.labels(
                method=method, endpoint=endpoint, service=service_name
            ).observe(duration)
            ACTIVE_REQUESTS.labels(service=service_name).dec()
            
    return middleware

def metrics_endpoint():
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)
