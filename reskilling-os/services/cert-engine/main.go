package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/google/uuid"
)

// Certificate represents an issued skill certificate
type Certificate struct {
	CertID     string    `json:"cert_id"`
	WorkerID   string    `json:"worker_id"`
	SkillName  string    `json:"skill_name"`
	Score      float64   `json:"score"`
	IssuedAt   time.Time `json:"issued_at"`
	ExpiresAt  *time.Time `json:"expires_at,omitempty"`
	BlockchainTxHash string `json:"blockchain_tx_hash,omitempty"`
	Status     string    `json:"status"` // issued, revoked, expired
}

// IssueCertRequest is the request payload for issuing a certificate
type IssueCertRequest struct {
	WorkerID  string  `json:"worker_id"`
	SkillName string  `json:"skill_name"`
	Score     float64 `json:"score"`
}

// in-memory certificate store (use a DB in production)
var certStore = make(map[string]Certificate)

func healthHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"status":  "healthy",
		"service": "cert-engine",
		"version": "1.0.0",
	})
}

func issueCertHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req IssueCertRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	if req.WorkerID == "" || req.SkillName == "" {
		http.Error(w, "worker_id and skill_name are required", http.StatusBadRequest)
		return
	}

	if req.Score < 70.0 {
		http.Error(w, fmt.Sprintf("Score %.1f below passing threshold of 70.0", req.Score), http.StatusUnprocessableEntity)
		return
	}

	expiry := time.Now().AddDate(2, 0, 0) // 2 years validity
	cert := Certificate{
		CertID:           uuid.New().String(),
		WorkerID:         req.WorkerID,
		SkillName:        req.SkillName,
		Score:            req.Score,
		IssuedAt:         time.Now().UTC(),
		ExpiresAt:        &expiry,
		BlockchainTxHash: fmt.Sprintf("0x%s", uuid.New().String()[:40]),
		Status:           "issued",
	}

	certStore[cert.CertID] = cert

	log.Printf("Certificate issued: cert_id=%s worker_id=%s skill=%s score=%.1f",
		cert.CertID, cert.WorkerID, cert.SkillName, cert.Score)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(cert)
}

func getCertHandler(w http.ResponseWriter, r *http.Request) {
	certID := r.URL.Query().Get("cert_id")
	if certID == "" {
		http.Error(w, "cert_id query parameter is required", http.StatusBadRequest)
		return
	}

	cert, ok := certStore[certID]
	if !ok {
		http.Error(w, "Certificate not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(cert)
}

func listWorkerCertsHandler(w http.ResponseWriter, r *http.Request) {
	workerID := r.URL.Query().Get("worker_id")
	if workerID == "" {
		http.Error(w, "worker_id query parameter is required", http.StatusBadRequest)
		return
	}

	var certs []Certificate
	for _, c := range certStore {
		if c.WorkerID == workerID {
			certs = append(certs, c)
		}
	}

	if certs == nil {
		certs = []Certificate{}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(certs)
}

func verifyCertHandler(w http.ResponseWriter, r *http.Request) {
	certID := r.URL.Query().Get("cert_id")
	cert, ok := certStore[certID]
	if !ok {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]interface{}{
			"valid":  false,
			"reason": "Certificate not found",
		})
		return
	}

	isValid := cert.Status == "issued" && (cert.ExpiresAt == nil || cert.ExpiresAt.After(time.Now()))
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"valid":    isValid,
		"cert_id":  cert.CertID,
		"worker_id": cert.WorkerID,
		"skill":    cert.SkillName,
		"status":   cert.Status,
	})
}

func main() {
	port := os.Getenv("SERVICE_PORT")
	if port == "" {
		port = "8005"
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/health", healthHandler)
	mux.HandleFunc("/api/v1/certs/issue", issueCertHandler)
	mux.HandleFunc("/api/v1/certs/get", getCertHandler)
	mux.HandleFunc("/api/v1/certs/worker", listWorkerCertsHandler)
	mux.HandleFunc("/api/v1/certs/verify", verifyCertHandler)

	addr := fmt.Sprintf(":%s", port)
	log.Printf("cert-engine service starting on %s", addr)
	if err := http.ListenAndServe(addr, mux); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
