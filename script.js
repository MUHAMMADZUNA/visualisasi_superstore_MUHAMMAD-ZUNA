const width = 1000;
const radius = width / 2;

// Membuat layout radial tree
const tree = d3.tree()
    .size([2 * Math.PI, radius - 120]);

// Memilih SVG
const svg = d3.select("svg")
    .attr("viewBox", [-width / 2, -width / 2, width, width]);

// Group utama
const g = svg.append("g");

// Load data JSON
d3.json("data.json").then(data => {

    // Membuat hierarchy
    const root = d3.hierarchy(data);

    // Generate posisi node
    tree(root);

    // =========================
    // MEMBUAT GARIS / LINKS
    // =========================
    g.append("g")
        .selectAll("path")
        .data(root.links())
        .join("path")
        .attr("class", "link")
        .attr("d", d3.linkRadial()
            .angle(d => d.x)
            .radius(d => d.y)
        );

    // =========================
    // MEMBUAT NODE
    // =========================
    const node = g.append("g")
        .selectAll("g")
        .data(root.descendants())
        .join("g")
        .attr("class", "node")
        .attr("transform", d => `
            rotate(${(d.x * 180 / Math.PI) - 90})
            translate(${d.y},0)
        `);

    // =========================
    // WARNA NODE BERDASARKAN LEVEL
    // =========================
    function getNodeColor(depth) {
        if (depth === 0) return "#ff4d4d"; // Root
        if (depth === 1) return "#4d79ff"; // Tahun
        if (depth === 2) return "#00b894"; // Quartal
        return "#fdcb6e"; // Category
    }

    // =========================
    // NODE CIRCLE
    // =========================
    node.append("circle")
        .attr("r", d => d.depth === 0 ? 10 : 6)
        .attr("fill", d => getNodeColor(d.depth));

    // =========================
    // LABEL TEXT
    // =========================
    node.append("text")
        .attr("dy", "0.31em")
        .attr("x", d => d.x < Math.PI ? 12 : -12)
        .attr("text-anchor", d => d.x < Math.PI ? "start" : "end")
        .attr("transform", d => d.x >= Math.PI ? "rotate(180)" : null)
        .style("font-size", d => d.depth === 0 ? "16px" : "12px")
        .style("font-weight", d => d.depth <= 1 ? "bold" : "normal")
        .text(d => d.data.name);

    // =========================
    // TOOLTIP
    // =========================
    node.append("title")
        .text(d => `Node: ${d.data.name}`);

    // =========================
    // ANIMASI MUNCUL
    // =========================
    node.style("opacity", 0)
        .transition()
        .duration(1000)
        .style("opacity", 1);

});