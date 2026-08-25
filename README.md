# FleetCharge Optimizer

Build an EV Fleet Battery Preconditioning Optimizer web app with the following:

1. Dashboard showing:

   - Total vehicles in fleet

   - Vehicles needing preconditioning

   - Fleet availability % (without optimization vs with optimization)

   - Total daily cost savings

2. Data Input Section:

   - Upload or paste fleet data (CSV/JSON format):

     - Vehicle ID

     - Vehicle Model

     - Battery Capacity (kWh)

     - Current SOC (State of Charge) %

     - Departure Time

     - Trip Distance (miles)

     - Ambient Temperature (°F)

3. Optimization Results Table showing:

   - Vehicle ID

   - Decision (PRECOND_REQUIRED or NORMAL)

   - Reason

   - Cost Without Precond

   - Cost With Precond

   - Daily Savings

4. Charts/Visualizations:

   - Bar chart: Vehicles needing precond vs not needing

   - Line chart: Cumulative daily savings

   - Gauge chart: Fleet availability improvement

5. Settings Panel:

   - Range Loss % (default 20%)

   - Precond Duration (minutes) (default 20)

   - Off-Peak Rate ($/kWh) (default $0.12)

   - Efficiency (miles/kWh) (default 3.5)

6. Export Options:

   - Download results as CSV

   - Download summary report as PDF

Make it mobile-friendly with a clean, professional design.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/188e2fbb-061f-42e7-8024-972c9786d2b0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
