package main

import (
	"encoding/json"
	"fmt"
	"image"
	"image/color"
	"image/draw"
	"image/png"
	"log"
	"math"
	"net/http"
	"os"
	"time"
)

// --- Domain ---

type ProcessRequest struct {
	ImageName string `json:"image_name"`
	BorderPx  int    `json:"border_px"`
}

type ProcessResponse struct {
	CutLineUrl string `json:"cut_line_url"`
	PreviewUrl string `json:"preview_url"`
	Duration   string `json:"duration"`
}

// --- Computer Vision Simulation ---

// In a real app we would use "github.com/fogleman/gg" or pure image manipulation
// Here we generate a dummy cutline image

func createCutLine(width, height int) *image.RGBA {
	dc := image.NewRGBA(image.Rect(0, 0, width, height))
	// Draw transparent background
	draw.Draw(dc, dc.Bounds(), image.Transparent, image.Point{}, draw.Src)
	
	// Draw a mock contour (circleish)
	center := image.Point{width / 2, height / 2}
	radius := float64(math.Min(float64(width), float64(height)) / 3.0)
	
	cyan := color.RGBA{0, 255, 255, 255}
	
	// Bresenham-like circle drawing for simulation
	for angle := 0.0; angle < 360; angle += 0.5 {
		rad := angle * (math.Pi / 180)
		x := center.X + int(radius*math.Cos(rad))
		y := center.Y + int(radius*math.Sin(rad))
		
		// Make line thicker
		for dx := -2; dx <= 2; dx++ {
			for dy := -2; dy <= 2; dy++ {
				dc.Set(x+dx, y+dy, cyan)
			}
		}
	}
	
	return dc
}

// --- Handlers ---

func handleUpload(w http.ResponseWriter, r *http.Request) {
	enableCors(&w)
	// Mock upload handler
	json.NewEncoder(w).Encode(map[string]string{"status": "uploaded", "id": "img_123"})
}

func handleProcess(w http.ResponseWriter, r *http.Request) {
	enableCors(&w)
	
	// Simulate CV Processing Time
	time.Sleep(1 * time.Second)
	
	// Generate a dynamic cutline image on the fly? 
	// For this demo, we'll just return a success signal and let Frontend draw it
	// or returning a path to a static asset.
	
	resp := ProcessResponse{
		CutLineUrl: "/api/assets/cutline_temp.png",
		PreviewUrl: "/api/assets/preview_temp.png",
		Duration:   "1.2s",
	}
	
	json.NewEncoder(w).Encode(resp)
}

func handleGeneratePDF(w http.ResponseWriter, r *http.Request) {
	enableCors(&w)
	time.Sleep(2 * time.Second) // PDF generation is heavy
	
	w.Header().Set("Content-Type", "application/pdf")
	w.Header().Set("Content-Disposition", "attachment; filename=print_ready.pdf")
	// Write dummy bytes
	w.Write([]byte("%PDF-1.4... (Mock PDF Data)"))
}

func enableCors(w *http.ResponseWriter) {
	(*w).Header().Set("Access-Control-Allow-Origin", "*")
	(*w).Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
	(*w).Header().Set("Access-Control-Allow-Headers", "Content-Type")
}

func main() {
	fmt.Println("Sticker Mule CLI Service running on :9092")
	
	http.HandleFunc("/api/upload", handleUpload)
	http.HandleFunc("/api/process", handleProcess)
	http.HandleFunc("/api/pdf", handleGeneratePDF)
	
	log.Fatal(http.ListenAndServe(":9092", nil))
}
