package clock

import (
	"encoding/json"
	"os"
	"time"
)

type SafetyState struct {
	ClockSafe   bool      `json:"clock_safe"`
	Reason      string    `json:"reason"`
	LastSeenUTC time.Time `json:"last_seen_utc"`
}

type Safety interface {
	Check(now time.Time) SafetyState
	Touch(now time.Time) error
}

type FileSafety struct {
	Path      string
	LastSeen  time.Time
	Threshold time.Duration // es. 5 * time.Minute
}

func (f *FileSafety) load() {
	b, err := os.ReadFile(f.Path)
	if err == nil && len(b) > 0 {
		_ = json.Unmarshal(b, &f.LastSeen)
	}
}

func (f *FileSafety) save(ts time.Time) error {
	tmp := f.Path + ".tmp"
	b, _ := json.Marshal(ts.UTC())
	if err := os.WriteFile(tmp, b, 0o644); err != nil {
		return err
	}
	return os.Rename(tmp, f.Path) // atomic rename
}

func (f *FileSafety) Check(now time.Time) SafetyState {
	if f.LastSeen.IsZero() {
		f.load()
	}
	if !f.LastSeen.IsZero() && now.Before(f.LastSeen.Add(-f.Threshold)) {
		return SafetyState{ClockSafe: false, Reason: "clock went backwards", LastSeenUTC: f.LastSeen}
	}
	return SafetyState{ClockSafe: true, LastSeenUTC: f.LastSeen}
}

func (f *FileSafety) Touch(now time.Time) error {
	// salva al massimo ogni 30 minuti
	if now.Sub(f.LastSeen) < 30*time.Minute {
		return nil
	}
	f.LastSeen = now.UTC()
	return f.save(f.LastSeen)
}
