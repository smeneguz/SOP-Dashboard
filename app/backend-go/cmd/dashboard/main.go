package main

import (
	"log"
	"os"

	"github.com/silviomeneguzzo/dashboard/internal/api"
	"github.com/silviomeneguzzo/dashboard/internal/clock"
	"github.com/silviomeneguzzo/dashboard/internal/compute"
	"github.com/silviomeneguzzo/dashboard/internal/config"
)

func main() {
	// Path config: in dev leggiamo da ../../data/config/farm.json
	cfgPath := os.Getenv("FARM_CONFIG_PATH")
	if cfgPath == "" {
		cfgPath = "../../data/config/farm.json"
	}

	cfg, err := config.LoadFarmConfig(cfgPath)
	if err != nil {
		log.Fatalf("config load error: %v", err)
	}

	clk := clock.SystemClock{}
	// TODO: qui andrà messo il motore di calcolo vero
	engine := compute.NewEngine() // sostituiremo più avanti con Engine reale

	srv := api.NewServer(cfg, clk, engine)
	log.Println("backend listening on :8080")
	if err := srv.ListenAndServe(":8080"); err != nil {
		log.Fatal(err)
	}
}
