// Written for Apache ECharts 6.1. The only ECharts code the kit loads: the core, the SVG renderer, and the three chart
// types and four parts its charts use. Chart.tsx imports this file after the page has drawn, so ECharts never holds up
// the first paint and lands in its own chunk. Add a chart type here only when a kit chart draws it.
//
// SVG, not canvas: the screen check reads chart marks from the page, and a canvas is one opaque picture to it.

import { use, init } from "echarts/core";
import { BarChart, LineChart, PieChart } from "echarts/charts";
import { GridComponent, LegendComponent, MarkLineComponent, TooltipComponent } from "echarts/components";
import { SVGRenderer } from "echarts/renderers";

use([LineChart, BarChart, PieChart, GridComponent, TooltipComponent, LegendComponent, MarkLineComponent, SVGRenderer]);

export { init };
