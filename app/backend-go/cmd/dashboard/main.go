package main

import (
	"log"
	"os"
	"time"

	"github.com/silviomeneguzzo/dashboard/internal/api"
	"github.com/silviomeneguzzo/dashboard/internal/clock"
	"github.com/silviomeneguzzo/dashboard/internal/compute"
	"github.com/silviomeneguzzo/dashboard/internal/config"
)

func main() {
	cfgPath := os.Getenv("FARM_CONFIG_PATH")
	if cfgPath == "" {
		cfgPath = "../../data/config/farm.json" // dev path
	}

	mediaPath := os.Getenv("FARM_MEDIA_PATH")
	if mediaPath == "" {
		mediaPath = "../../data/farm-media" // dev path
	}

	cfg, err := config.LoadFarmConfig(cfgPath)
	if err != nil {
		log.Fatalf("config load error: %v", err)
	}

	clk := clock.SystemClock{}
	eng := compute.NewEngine()

	// safety file path (dev): ../../data/meta/last_seen.json
	safety := &clock.FileSafety{
		Path:      "../../data/meta/last_seen.json",
		Threshold: 5 * time.Minute,
	}

	// background touch ogni 30'
	go func() {
		t := time.NewTicker(30 * time.Minute)
		for range t.C {
			_ = safety.Touch(clk.Now())
		}
	}()

	srv := api.NewServer(cfg, clk, eng, safety, mediaPath)
	log.Println("backend listening on :8080")
	if err := srv.ListenAndServe(":8080"); err != nil {
		log.Fatal(err)
	}
}
