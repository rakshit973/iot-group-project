// ======== FRITZING MAIN — ASSEMBLY & WIRES ========

// ---- PAN & ZOOM ----
let scale=0.72, panX=60, panY=10;
let dragging=false, dragSX, dragSY;

function applyTransform(){
    document.getElementById('canvas-inner').style.transform=
        `translate(${panX}px,${panY}px) scale(${scale})`;
    document.getElementById('zoom-pct').textContent=Math.round(scale*100)+'%';
}
function zoomIn(){scale=Math.min(2,scale+0.1);applyTransform();}
function zoomOut(){scale=Math.max(0.25,scale-0.1);applyTransform();}
function resetView(){scale=0.72;panX=60;panY=10;applyTransform();}

const wrap=document.getElementById('canvas-wrap');
wrap.addEventListener('mousedown',e=>{dragging=true;dragSX=e.clientX-panX;dragSY=e.clientY-panY;});
wrap.addEventListener('mousemove',e=>{if(dragging){panX=e.clientX-dragSX;panY=e.clientY-dragSY;applyTransform();}});
wrap.addEventListener('mouseup',()=>dragging=false);
wrap.addEventListener('mouseleave',()=>dragging=false);
wrap.addEventListener('wheel',e=>{
    e.preventDefault();
    scale=Math.max(0.25,Math.min(2,scale+(e.deltaY>0?-0.05:0.05)));
    applyTransform();
},{passive:false});

// ---- TOOLTIP ----
const ttEl=document.getElementById('tooltip');
canvas.addEventListener('mousemove',e=>{
    const rect=canvas.getBoundingClientRect();
    const mx=(e.clientX-rect.left)/(rect.width/W);
    const my=(e.clientY-rect.top)/(rect.height/H);
    let hit=null;
    for(const a of hitAreas){
        if(mx>=a.x&&mx<=a.x+a.w&&my>=a.y&&my<=a.y+a.h){hit=a;break;}
    }
    if(hit){
        ttEl.querySelector('.tt-title').textContent=hit.title;
        ttEl.querySelector('.tt-detail').textContent=hit.detail;
        ttEl.style.left=(e.clientX+14)+'px';
        ttEl.style.top=(e.clientY-10)+'px';
        ttEl.classList.add('visible');
        canvas.style.cursor='pointer';
    }else{
        ttEl.classList.remove('visible');
        canvas.style.cursor='grab';
    }
});

// ======== DRAW ALL ========
function drawAll(){
    ctx.clearRect(0,0,W,H);

    // Background (workshop table)
    ctx.fillStyle='#e8e0d0';ctx.fillRect(0,0,W,H);
    // Subtle wood grain
    ctx.globalAlpha=0.03;
    for(let i=0;i<H;i+=8){
        ctx.fillStyle=i%16?'#000':'#fff';
        ctx.fillRect(0,i,W,4);
    }
    ctx.globalAlpha=1;
    // Grid dots
    ctx.fillStyle='rgba(0,0,0,0.05)';
    for(let gx=0;gx<W;gx+=20)for(let gy=0;gy<H;gy+=20){
        ctx.beginPath();ctx.arc(gx,gy,0.7,0,Math.PI*2);ctx.fill();
    }

    // Title
    ctx.fillStyle='#1a237e';ctx.font='bold 24px Inter';ctx.textAlign='left';
    ctx.fillText('IoT Smart Classroom — Circuit Diagram (High Detail)',30,40);
    ctx.fillStyle='#757575';ctx.font='13px Inter';
    ctx.fillText('ESP32 + DHT11 + MQ-135 + LDR + IR + 4CH Relay + ESP-CAM',30,60);

    // ===== PLACE COMPONENTS =====
    const bbX=220, bbY=160;
    drawBreadboard(bbX, bbY, 750, 310);

    const esp=drawESP32(340, 175);

    const dht=drawDHT11(570, 80);
    const mq=drawMQ135(710, 75);

    const ldr=drawLDR(570, 540);
    const ir=drawIR(710, 540);

    const rel=drawRelay(1150, 175);

    const cam=drawESPCAM(1200, 500);

    const bat=drawBattery(40, 310);

    drawPinTable(40, 680);
    drawNotes(500, 720);
    drawAppliances(1150, 760);

    // ===== WIRES =====
    const espPinY = (idx) => esp.ps + idx * esp.pg;
    const espLX = esp.x - 1;
    const espRX = esp.x + esp.w + 1;

    // Power: Battery → Regulator
    drawWire([[bat.x+bat.w+10, bat.y+24],[bat.vrX, bat.vrY+14]], '#e53935', 3);
    drawWire([[bat.x+bat.w+10, bat.y+46],[bat.vrX, bat.vrY+40]], '#212121', 3);

    // Regulator → Breadboard + rail
    drawWire([[bat.vrX+65, bat.vrY+14],[bbX+25, bbY+18]], '#e53935', 3);
    drawWire([[bat.vrX+65, bat.vrY+40],[bbX+25, bbY+40]], '#212121', 3);

    // ESP32 3V3 → + rail
    drawWire([[espLX, espPinY(0)],[espLX-30, espPinY(0)],[espLX-30, bbY+18],[bbX+55, bbY+18]], '#e53935', 2.5);
    // ESP32 GND → - rail
    drawWire([[espLX, espPinY(1)],[espLX-40, espPinY(1)],[espLX-40, bbY+40],[bbX+55, bbY+40]], '#212121', 2.5);

    // DHT VCC
    drawWire([[dht.x+23, dht.y+dht.h+4],[dht.x+23, dht.y+dht.h+25],[bbX+400, dht.y+dht.h+25],[bbX+400, bbY+18]], '#e53935', 2);
    // DHT DATA → GPIO 4
    drawWire([[dht.x+45, dht.y+dht.h+4],[dht.x+45, dht.y+dht.h+35],[espRX+40, espPinY(4)-50],[espRX, espPinY(4)]], '#fdd835', 2.5);
    // DHT GND
    drawWire([[dht.x+67, dht.y+dht.h+4],[dht.x+67, dht.y+dht.h+25],[bbX+420, dht.y+dht.h+25],[bbX+420, bbY+40]], '#212121', 2);

    // MQ135 VCC (5V)
    drawWire([[mq.x+12, mq.y+mq.h+4],[mq.x+12, mq.y+mq.h+30],[bbX+500, mq.y+mq.h+30],[bbX+500, bbY+18]], '#e53935', 2);
    // MQ135 AO → GPIO 34
    drawWire([[mq.x+34, mq.y+mq.h+4],[mq.x+34, mq.y+mq.h+45],[espRX+90, espPinY(11)],[espRX, espPinY(11)]], '#1e88e5', 2.5);
    // MQ135 GND
    drawWire([[mq.x+78, mq.y+mq.h+4],[mq.x+78, mq.y+mq.h+30],[bbX+530, mq.y+mq.h+30],[bbX+530, bbY+40]], '#212121', 2);

    // LDR VCC
    drawWire([[ldr.x+10, ldr.y+ldr.h+4],[ldr.x+10, ldr.y+ldr.h+20],[ldr.x-50, ldr.y+ldr.h+20],[ldr.x-50, bbY+280-18],[bbX+400, bbY+280-18]], '#e53935', 2);
    // LDR AO → GPIO 35
    drawWire([[ldr.x+32, ldr.y+ldr.h+4],[ldr.x+32, ldr.y+ldr.h+32],[espRX+80, espPinY(10)],[espRX, espPinY(10)]], '#1e88e5', 2.5);
    // LDR GND
    drawWire([[ldr.x+66, ldr.y+ldr.h+4],[ldr.x+66, ldr.y+ldr.h+20],[ldr.x+110, ldr.y+ldr.h+20],[ldr.x+110, bbY+280-4],[bbX+420, bbY+280-4]], '#212121', 2);

    // IR VCC
    drawWire([[ir.x+15, ir.y+ir.h+4],[ir.x+15, ir.y+ir.h+20],[ir.x-20, ir.y+ir.h+20],[ir.x-20, bbY+280-18]], '#e53935', 2);
    // IR OUT → GPIO 27
    drawWire([[ir.x+39, ir.y+ir.h+4],[ir.x+39, ir.y+ir.h+35],[espRX+70, espPinY(5)],[espRX, espPinY(5)]], '#43a047', 2.5);
    // IR GND
    drawWire([[ir.x+63, ir.y+ir.h+4],[ir.x+63, ir.y+ir.h+20],[ir.x+100, ir.y+ir.h+20],[ir.x+100, bbY+280-4]], '#212121', 2);

    // Relay VCC (5V from + rail)
    drawWire([[rel.pinStartX, rel.y+rel.h+12],[rel.pinStartX, rel.y+rel.h+40],[bbX+720, rel.y+rel.h+40],[bbX+720, bbY+18]], '#e53935', 2.5);
    // Relay GND
    drawWire([[rel.pinStartX+42, rel.y+rel.h+12],[rel.pinStartX+42, rel.y+rel.h+55],[bbX+740, rel.y+rel.h+55],[bbX+740, bbY+40]], '#212121', 2.5);

    // Relay IN1 → GPIO 16 (RX2)
    drawWire([[rel.pinStartX+84, rel.y+rel.h+12],[rel.pinStartX+84, rel.y+rel.h+65],[espLX-55, rel.y+rel.h+65],[espLX-55, espPinY(5)],[espLX, espPinY(5)]], '#fb8c00', 2.5);
    // Relay IN2 → GPIO 17 (TX2)
    drawWire([[rel.pinStartX+126, rel.y+rel.h+12],[rel.pinStartX+126, rel.y+rel.h+75],[espLX-65, rel.y+rel.h+75],[espLX-65, espPinY(6)],[espLX, espPinY(6)]], '#fb8c00', 2.5);
    // Relay IN3 → GPIO 18 (D18)
    drawWire([[rel.pinStartX+168, rel.y+rel.h+12],[rel.pinStartX+168, rel.y+rel.h+85],[espLX-75, rel.y+rel.h+85],[espLX-75, espPinY(8)],[espLX, espPinY(8)]], '#fb8c00', 2.5);
    // Relay IN4 → GPIO 19 (D19)
    drawWire([[rel.pinStartX+210, rel.y+rel.h+12],[rel.pinStartX+210, rel.y+rel.h+95],[espLX-85, rel.y+rel.h+95],[espLX-85, espPinY(9)],[espLX, espPinY(9)]], '#fb8c00', 2.5);

    // ESP-CAM VCC
    drawWire([[cam.x+15, cam.y+cam.h+4],[cam.x+15, cam.y+cam.h+25],[rel.pinStartX-15, cam.y+cam.h+25],[rel.pinStartX-15, rel.y+rel.h+40]], '#e53935', 2);
    // ESP-CAM GND
    drawWire([[cam.x+35, cam.y+cam.h+4],[cam.x+35, cam.y+cam.h+40],[rel.pinStartX+25, cam.y+cam.h+40],[rel.pinStartX+25, rel.y+rel.h+55]], '#212121', 2);
    // ESP-CAM TX → serial
    drawWire([[cam.x+55, cam.y+cam.h+4],[cam.x+55, cam.y+cam.h+55],[950, cam.y+cam.h+55],[950, espPinY(5)+100]], '#8e24aa', 2);
    // ESP-CAM RX → serial
    drawWire([[cam.x+75, cam.y+cam.h+4],[cam.x+75, cam.y+cam.h+65],[970, cam.y+cam.h+65],[970, espPinY(6)+100]], '#8e24aa', 2);

    // Relay terminal → Appliances (green wires to NO terminals)
    for(let i=0;i<4;i++){
        drawWire([
            [rel.x+45+i*68, rel.y-18],
            [rel.x+45+i*68, rel.y-40-i*8],
            [1420, rel.y-40-i*8],
            [1420, 780+i*35],
        ], '#43a047', 2);
    }
}

// ---- INIT ----
drawAll();
applyTransform();
window.addEventListener('resize', drawAll);
