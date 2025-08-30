package api

import (
	"encoding/json"
	"log"
	"net/http"
	"time"

	"github.com/silviomeneguzzo/dashboard/internal/clock"
	"github.com/silviomeneguzzo/dashboard/internal/compute"
	"github.com/silviomeneguzzo/dashboard/internal/config"
)

type Server struct {
	cfg config.FarmConfig
	clk clock.Clock
	eng compute.Engine
	mux *http.ServeMux
}

func NewServer(cfg config.FarmConfig, clk clock.Clock, eng compute.Engine) *Server {
	s := &Server{cfg: cfg, clk: clk, eng: eng, mux: http.NewServeMux()}
	s.routes()
	return s
}

func (s *Server) ListenAndServe(addr string) error {
	return http.ListenAndServe(addr, s.mux)
}

func (s *Server) routes() {
	s.mux.HandleFunc("/api/health", s.handleHealth)
	s.mux.HandleFunc("/api/config", s.handleConfig)
	s.mux.HandleFunc("/api/summary", s.handleSummary)
	// Nota: il serving degli asset frontend lo aggiungerai nella fase di deploy prod.
	//TODO: aggiungere CORS se necessario
}

func (s *Server) handleHealth(w http.ResponseWriter, r *http.Request) {
	resp := map[string]any{
		"status":  "ok",
		"clock":   "system",
		"utc_now": s.clk.Now().Format(time.RFC3339),
		"version": "dev",
	}
	writeJSON(w, http.StatusOK, resp)
}

func (s *Server) handleConfig(w http.ResponseWriter, r *http.Request) {
	// Espone un subset “sicuro” ma utile al FE
	pub := map[string]any{
		"farm_id":        s.cfg.FarmID,
		"name":           s.cfg.Name,
		"adoption_month": s.cfg.AdoptionMonth,
		"units":          s.cfg.Units,
		"tick":           s.cfg.Tick,
		"heads_count":    s.cfg.HeadsCount,
		"inputs":         s.cfg.Inputs,
		"seasonality":    s.cfg.ModelParams.Seasonality,
		"features":       s.cfg.Features,
	}
	writeJSON(w, http.StatusOK, pub)
}

func (s *Server) handleSummary(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	fromStr, toStr := q.Get("from"), q.Get("to")
	scope := compute.Scope(q.Get("scope"))
	if scope != "absolute" && scope != "per_head" {
		scope = "absolute"
	}

	// default: ultimi 30 giorni (periodo giornaliero o tick da config)
	now := s.clk.Now().Truncate(24 * time.Hour)
	from, to := now.AddDate(0, 0, -30), now
	var err error
	if fromStr != "" {
		from, err = time.Parse("2006-01-02", fromStr)
		if err != nil {
			http.Error(w, "bad from", http.StatusBadRequest)
			return
		}
	}
	if toStr != "" {
		to, err = time.Parse("2006-01-02", toStr)
		if err != nil {
			http.Error(w, "bad to", http.StatusBadRequest)
			return
		}
	}

	sum, err := s.eng.Summary(from, to, scope, s.cfg)
	if err != nil {
		log.Println("summary err:", err)
		http.Error(w, "internal", http.StatusInternalServerError)
		return
	}
	writeJSON(w, http.StatusOK, sum)
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(v)
}
