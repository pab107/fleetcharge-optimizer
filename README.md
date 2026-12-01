# FleetWarm Optimizer

Decides which EV fleet vehicles need battery preconditioning before
departure, and shows the cost and availability impact across the fleet.

**Live demo:** https://ev-precond-wizard.lovable.app/
<img width="1504" height="1272" alt="Fleet Optimizer pix" src="https://github.com/user-attachments/assets/b09c90b7-cea6-498a-ade4-19b446e5250b" />


## The problem
In cold weather, EV batteries can lose a significant share of usable range.
Fleet operators either precondition every vehicle (wasting energy and money)
or none (risking vehicles that can't finish their route). Neither is optimal.

## What it does
- **Ingests fleet data** (CSV or JSON): vehicle, battery capacity, state of
  charge, departure time, trip distance, and ambient temperature
- **Makes a per-vehicle decision** (precondition required or normal) with
  the reason, based on whether cold-weather range loss would put the trip
  at risk
- **Quantifies the impact:** cost with vs. without preconditioning, daily
  savings per vehicle, and fleet availability before vs. after optimization
- **Fleet dashboard** with charts for vehicles needing preconditioning,
  cumulative savings, and availability improvement
- **Adjustable assumptions:** range loss (default 20%), preconditioning time
  (20 min), off-peak electricity rate ($0.12/kWh), efficiency (3.5 mi/kWh)
- **Exports** results to CSV and a summary report to PDF
- **AI-generated recommendations:** prioritized, per-vehicle guidance
- **Flexible input:** paste CSV/JSON, import a public Google Sheet, or generate mock data

## Results (10-vehicle sample fleet)
- Flagged 8 of 10 vehicles (80%) as cold-soaked and needing
  preconditioning, each with a per-vehicle reason
- Modeled **$551/day in savings (~$16.5K/month)** versus sending
  vehicles out without preconditioning
- Most of the savings came from a few vehicles: the model ranks
  which vehicles matter most, so operators can prioritize

## Why it matters
Preconditioning only the vehicles that need it, on off-peak power, raises
fleet readiness while lowering energy cost: a decision fleet managers
currently make by rule of thumb.

## Built with
TypeScript · React · built and iterated with Lovable (AI-assisted development)

## Run locally
```sh
npm install
npm run dev
```
