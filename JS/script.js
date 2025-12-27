document.addEventListener('DOMContentLoaded', function() {
    
	    // --- Footer Dynamic Year ---
    const yearSpan = document.getElementById('current-year');
    if(yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
    // --- Filter Button Logic ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // 1. Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            
            // 2. Add active class to the clicked button
            this.classList.add('active');

            // 3. Get the filter value (e.g., 'dna', 'rna', or 'all')
            const filterValue = this.getAttribute('data-filter');

            // 4. Loop through products and show/hide them
            productCards.forEach(card => {
                const category = card.getAttribute('data-category');

                if (filterValue === 'all' || category === filterValue) {
                    card.classList.remove('hide-product');
                    // Optional: fade in effect
                    card.style.opacity = '0';
                    setTimeout(() => card.style.opacity = '1', 50);
                } else {
                    card.classList.add('hide-product');
                }
            });
        });
    });

    // --- Lab Tools Calculator Logic (Oligo) ---
    const seqInput = document.getElementById('dna-sequence');
    const seqLength = document.getElementById('seq-length');
    const clearBtn = document.getElementById('clear-btn');
    const analyzeBtn = document.getElementById('analyze-btn');
    const resultsArea = document.getElementById('results-area');
    
    // Result fields
    const resTm = document.getElementById('res-tm');
    const resGc = document.getElementById('res-gc');
    const resMw = document.getElementById('res-mw');
    const tmMethod = document.getElementById('tm-method');

    if(seqInput && seqLength) {
        // Real-time length counter
        seqInput.addEventListener('input', function() {
            const cleanSeq = this.value.replace(/[^ATCGatcg]/g, '');
            seqLength.textContent = cleanSeq.length + " bp";
            if(cleanSeq.length === 0) {
                resultsArea.style.display = 'none';
            }
        });

        // Clear button
        if(clearBtn) {
            clearBtn.addEventListener('click', function() {
                seqInput.value = '';
                seqLength.textContent = "0 bp";
                resultsArea.style.display = 'none';
            });
        }

        // Analyze Button Logic
        if(analyzeBtn) {
            analyzeBtn.addEventListener('click', function() {
                const seq = seqInput.value.toUpperCase().replace(/[^ATCG]/g, '');
                
                if(seq.length < 2) {
                    alert("Please enter a valid DNA sequence (at least 2 base pairs).");
                    return;
                }

                // 1. Calculate GC Content
                const gcCount = (seq.match(/[GC]/g) || []).length;
                const gcPercent = ((gcCount / seq.length) * 100).toFixed(1);

                // 2. Calculate Tm (Simple approximation for demo)
                const atCount = seq.length - gcCount;
                let tm = (2 * atCount) + (4 * gcCount);

                const method = tmMethod.value;
                if(method === 'advanced') {
                    tm = tm + (seq.length > 14 ? 5 : 2); 
                }

                // 3. Calculate Molecular Weight
                const aCount = (seq.match(/A/g) || []).length;
                const tCount = (seq.match(/T/g) || []).length;
                const gCount = (seq.match(/G/g) || []).length;
                const cCount = (seq.match(/C/g) || []).length;
                
                const mw = (aCount * 313.2) + (tCount * 304.2) + (gCount * 329.2) + (cCount * 289.2);
                const mwDisplay = mw > 1000 ? (mw/1000).toFixed(2) + " kDa" : Math.round(mw) + " g/mol";

                // 4. Update UI
                resTm.textContent = tm.toFixed(1) + " °C";
                resGc.textContent = gcPercent + " %";
                resMw.textContent = mwDisplay;
                
                resultsArea.style.display = 'block';
            });
        }
    }

    // --- Smooth Scrolling ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if(targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // --- Navbar Shadow on Scroll ---
    window.addEventListener('scroll', function() {
        const header = document.querySelector('header');
        if (window.scrollY > 50) {
            header.style.boxShadow = "0 2px 10px rgba(0,0,0,0.1)";
        } else {
            header.style.boxShadow = "none";
        }
    });
});

// --- MODAL FUNCTIONS ---

function openModal(modalId) {
    document.getElementById(modalId).style.display = "block";
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = "none";
}

// Close modal if clicking outside content
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = "none";
    }
}

// --- TOOL 1: DNA/RNA CONVERTER LOGIC ---
function convertToRNA() {
    const input = document.getElementById('conv-input').value.toUpperCase().replace(/[^ATCG]/g, '');
    if(!input) return;
    // Replace T with U
    const rna = input.replace(/T/g, 'U');
    document.getElementById('conv-result').style.display = 'block';
    document.getElementById('conv-result').innerText = rna;
}

function convertToComplement() {
    const input = document.getElementById('conv-input').value.toUpperCase().replace(/[^ATCG]/g, '');
    if(!input) return;
    const map = { 'A': 'T', 'T': 'A', 'G': 'C', 'C': 'G' };
    const comp = input.split('').map(x => map[x]).join('');
    document.getElementById('conv-result').style.display = 'block';
    document.getElementById('conv-result').innerText = comp;
}

// --- TOOL 2: PRIMER PAIRER LOGIC ---
function generatePrimerPair() {
    const input = document.getElementById('pairer-input').value.toUpperCase().replace(/[^ATCG]/g, '');
    if(!input) return;
    
    const map = { 'A': 'T', 'T': 'A', 'G': 'C', 'C': 'G' };
    // Create reverse complement
    const comp = input.split('').map(x => map[x]).reverse().join('');
    
    document.getElementById('pairer-result').style.display = 'block';
    document.getElementById('pairer-result').innerHTML = `
        <strong>Forward:</strong> ${input}<br><br>
        <strong>Reverse Complement:</strong> ${comp}
    `;
}

// --- TOOL 3: NCBI BLAST API LOGIC ---
async function runBLAST() {
    const input = document.getElementById('blast-input').value.trim().replace(/[^ATCGatcg]/g, '');
    const loader = document.getElementById('blast-loader');
    const status = document.getElementById('blast-status');
    const tbody = document.getElementById('blast-tbody');
    const table = document.getElementById('blast-table');

    if(!input) {
        alert("Please enter a sequence to BLAST.");
        return;
    }

    // Reset UI
    tbody.innerHTML = '';
    loader.style.display = 'block';
    status.innerText = "Connecting to NCBI API...";
    table.style.display = 'none';

    try {
        // NCBI REST API URL for Nucleotide BLAST (XML Output)
        // Using QUERY and PROGRAM=blastn, DATABASE=nt
        const apiUrl = `https://blast.ncbi.nlm.nih.gov/Blast.cgi?PROGRAM=blastn&DATABASE=nt&QUERY=${input}&FORMAT_TYPE=XML&HITLIST_SIZE=5&ALIGNMENTS=5`;

        const response = await fetch(apiUrl);
        const text = await response.text();
        
        // Parse XML
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(text, "text/xml");
        
        const hits = xmlDoc.getElementsByTagName('Hit');
        tbody.innerHTML = ''; // Clear previous

        if(hits.length === 0) {
            status.innerText = "No hits found in database.";
            table.style.display = 'none';
        } else {
            status.innerText = `Found ${hits.length} hits.`;
            table.style.display = 'table';

            for(let i=0; i < hits.length; i++) {
                const hit = hits[i];
                const hitId = hit.getAttribute('hit_id');
                const def = hit.getElementsByTagName('Hit_def')[0].textContent;
                const hsp = hit.getElementsByTagName('Hsp')[0];
                const score = hsp.getElementsByTagName('Hsp_bit-score')[0].textContent;
                const evalue = hsp.getElementsByTagName('Hsp_evalue')[0].textContent;

                const row = `
                    <tr>
                        <td>${hitId}</td>
                        <td><a href="https://www.ncbi.nlm.nih.gov/nuccore/${hitId}" target="_blank">${hitId}</a></td>
                        <td>${score}</td>
                        <td class="e-value">${evalue}</td>
                        <td style="max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${def}</td>
                    </tr>
                `;
                tbody.innerHTML += row;
            }
        }

    } catch (error) {
        console.error(error);
        status.innerText = "Error: Browser blocked request (CORS).";
        alert("Due to browser security (CORS), direct API access is restricted. Opening NCBI in new tab...");
        window.open(`https://blast.ncbi.nlm.nih.gov/Blast.cgi?PROGRAM=blastn&QUERY=${input}`, '_blank');
    } finally {
        loader.style.display = 'none';
    }
}