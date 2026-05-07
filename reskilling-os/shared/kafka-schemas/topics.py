TOPICS = {
    "skill.assessment.completed": {
        "partitions": 6,
        "replication_factor": 1,
        "config": {"retention.ms": 604800000}  # 7 days
    },
    "risk.score.calculated": {
        "partitions": 3,
        "replication_factor": 1,
        "config": {"retention.ms": 604800000}
    },
    "path.generated": {
        "partitions": 3,
        "replication_factor": 1,
        "config": {"retention.ms": 604800000}
    },
    "path.step.completed": {
        "partitions": 6,
        "replication_factor": 1,
        "config": {"retention.ms": 604800000}
    },
    "certificate.issued": {
        "partitions": 3,
        "replication_factor": 1,
        "config": {"retention.ms": 604800000}
    },
    "job.match.found": {
        "partitions": 6,
        "replication_factor": 1,
        "config": {"retention.ms": 604800000}
    },
    "application.status.changed": {
        "partitions": 3,
        "replication_factor": 1,
        "config": {"retention.ms": 604800000}
    }
}
