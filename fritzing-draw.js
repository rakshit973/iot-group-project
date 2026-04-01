// ======== HIGH-DETAIL COMPONENT DRAWING ENGINE ========
const canvas = document.getElementById('fritzing');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const hitAreas = [];

function regHit(x,y,w,h,title,detail){ hitAreas.push({x,y,w,h,title,detail}); }

// ---- Helpers ----
function rRect(x,y,w,h,r,fill,stroke,lw){
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1.5;ctx.stroke();}
}

function shadow(x,y,w,h,r,blur,color){
    ctx.save();ctx.shadowColor=color||'rgba(0,0,0,0.25)';ctx.shadowBlur=blur||12;
    ctx.shadowOffsetX=3;ctx.shadowOffsetY=4;
    ctx.fillStyle='rgba(0,0,0,0)';ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
    ctx.restore();
}

function grad(x1,y1,x2,y2,stops){
    const g=ctx.createLinearGradient(x1,y1,x2,y2);
    stops.forEach(s=>g.addColorStop(s[0],s[1]));return g;
}

function radGrad(cx,cy,r1,r2,stops){
    const g=ctx.createRadialGradient(cx,cy,r1,cx,cy,r2);
    stops.forEach(s=>g.addColorStop(s[0],s[1]));return g;
}

function pinHeader(x,y,count,dir,labels,side){
    for(let i=0;i<count;i++){
        const px=dir==='v'?x:x+i*14;
        const py=dir==='v'?y+i*16.5:y;
        // Gold pin base
        rRect(px-4,py-4,8,8,1.5,'#c8a415','#a08510',1);
        // Inner hole
        ctx.fillStyle='#333';ctx.beginPath();ctx.arc(px,py,2,0,Math.PI*2);ctx.fill();
        // Highlight
        ctx.fillStyle='rgba(255,255,200,0.35)';
        ctx.beginPath();ctx.arc(px-1,py-1,1.5,0,Math.PI*2);ctx.fill();
        // Label
        if(labels&&labels[i]){
            ctx.fillStyle='#444';ctx.font='bold 8px JetBrains Mono';
            if(side==='left'){ctx.textAlign='right';ctx.fillText(labels[i],px-9,py+3);}
            else if(side==='right'){ctx.textAlign='left';ctx.fillText(labels[i],px+9,py+3);}
            else{ctx.textAlign='center';ctx.fillText(labels[i],px,py+14);}
        }
    }
}

// ======== BREADBOARD ========
function drawBreadboard(x,y,w,h){
    shadow(x,y,w,h,8,16);
    // Main board
    const bg=grad(x,y,x,y+h,[[0,'#f8f6f0'],[0.5,'#f0ede4'],[1,'#e6e2d8']]);
    rRect(x,y,w,h,8,bg,'#bbb',2);
    // Top bevel
    ctx.fillStyle='rgba(255,255,255,0.4)';
    ctx.fillRect(x+4,y+2,w-8,3);
    // Center channel with 3D groove
    const cy=y+h/2;
    ctx.fillStyle='#c8c4b8';ctx.fillRect(x+8,cy-7,w-16,14);
    ctx.fillStyle='rgba(0,0,0,0.08)';ctx.fillRect(x+8,cy-7,w-16,3);
    ctx.fillStyle='rgba(255,255,255,0.3)';ctx.fillRect(x+8,cy+4,w-16,3);
    // Center label
    ctx.fillStyle='rgba(0,0,0,0.06)';ctx.font='bold 24px Inter';ctx.textAlign='center';
    ctx.fillText('MB-102',x+w/2,cy+7);

    // Power rails with 3D
    drawPowerRail(x+8,y+8,w-16,20,true);  // top +
    drawPowerRail(x+8,y+30,w-16,20,false); // top -
    drawPowerRail(x+8,y+h-50,w-16,20,true); // bot +
    drawPowerRail(x+8,y+h-28,w-16,20,false);// bot -

    // Hole grid
    const startX=x+22, gapX=11.5;
    const topY=y+58, gapY=11.5;
    const botY=cy+12;
    for(let r=0;r<5;r++){
        for(let c=0;c<55;c++){
            drawHole(startX+c*gapX, topY+r*gapY);
            drawHole(startX+c*gapX, botY+r*gapY);
        }
    }
    // Column numbers
    ctx.fillStyle='#aaa';ctx.font='7px JetBrains Mono';ctx.textAlign='center';
    for(let c=0;c<55;c+=5) ctx.fillText(c+1,startX+c*gapX,y+54);
    // Row letters
    const rows='abcdefghij'.split('');
    for(let r=0;r<5;r++){
        ctx.fillText(rows[r],x+12,topY+r*gapY+3);
        ctx.fillText(rows[r+5],x+12,botY+r*gapY+3);
    }
    regHit(x,y,w,h,'Breadboard MB-102','830 tie points\n2 power rail buses\n5 rows × 55 columns per half');
}

function drawPowerRail(x,y,w,h,isPositive){
    const c=isPositive?'rgba(229,57,53,0.12)':'rgba(33,33,33,0.07)';
    ctx.fillStyle=c;ctx.fillRect(x,y,w,h);
    // 3D inset
    ctx.fillStyle='rgba(0,0,0,0.04)';ctx.fillRect(x,y,w,2);
    ctx.fillStyle='rgba(255,255,255,0.2)';ctx.fillRect(x,y+h-2,w,2);
    // Rail line
    ctx.strokeStyle=isPositive?'rgba(229,57,53,0.5)':'rgba(33,33,33,0.3)';
    ctx.lineWidth=1.5;ctx.setLineDash([6,3]);
    ctx.beginPath();ctx.moveTo(x+4,y+h/2);ctx.lineTo(x+w-4,y+h/2);ctx.stroke();
    ctx.setLineDash([]);
    // +/- label
    ctx.fillStyle=isPositive?'#e53935':'#555';ctx.font='bold 10px Inter';ctx.textAlign='left';
    ctx.fillText(isPositive?'+':'−',x-8,y+h/2+4);
}

function drawHole(x,y){
    // Outer ring (copper pad)
    ctx.fillStyle='#d4c896';ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.fill();
    // Inner hole (dark)
    ctx.fillStyle='#555';ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();
    // Depth illusion
    ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();ctx.arc(x,y+0.5,1.5,0,Math.PI*2);ctx.fill();
    // Highlight
    ctx.fillStyle='rgba(255,255,200,0.2)';ctx.beginPath();ctx.arc(x-0.5,y-0.5,1,0,Math.PI*2);ctx.fill();
}

// ======== ESP32 DEVKIT ========
function drawESP32(x,y){
    const w=58,h=280;
    shadow(x,y,w,h,5,14);
    // PCB body
    const pcb=grad(x,y,x,y+h,[[0,'#1a237e'],[0.3,'#1e2a90'],[0.7,'#161f6e'],[1,'#111860']]);
    rRect(x,y,w,h,5,pcb,'#0d1550',2);
    // PCB texture
    ctx.globalAlpha=0.04;
    for(let i=0;i<h;i+=3){ctx.fillStyle=i%6?'#fff':'#000';ctx.fillRect(x+2,y+i,w-4,1);}
    ctx.globalAlpha=1;
    // USB Micro connector
    const usbX=x+12,usbY=y-6;
    shadow(usbX,usbY,34,14,3,6);
    rRect(usbX,usbY,34,14,3,'#888','#555',1.5);
    rRect(usbX+4,usbY+3,26,8,2,'#444',null);
    ctx.fillStyle='#666';ctx.fillRect(usbX+8,usbY+5,18,4);
    ctx.fillStyle='rgba(255,255,255,0.08)';ctx.fillRect(usbX+2,usbY+1,30,3);
    // USB label
    ctx.fillStyle='rgba(255,255,255,0.3)';ctx.font='6px JetBrains Mono';ctx.textAlign='center';
    ctx.fillText('MICRO USB',x+w/2,y+16);
    // Main ESP32 chip (WROOM module)
    const chipX=x+6,chipY=y+60,chipW=46,chipH=52;
    rRect(chipX,chipY,chipW,chipH,3,'#333','#222',1);
    // Metal RF shield
    const shieldG=grad(chipX,chipY,chipX,chipY+chipH,[[0,'#888'],[0.3,'#aaa'],[0.6,'#999'],[1,'#777']]);
    rRect(chipX+2,chipY+2,chipW-4,chipH-4,2,shieldG,'#666',1);
    // Shield texture
    ctx.globalAlpha=0.06;
    for(let i=0;i<chipH-6;i+=4){ctx.fillStyle='#000';ctx.fillRect(chipX+3,chipY+3+i,chipW-6,1);}
    ctx.globalAlpha=1;
    // Chip text
    ctx.fillStyle='#ddd';ctx.font='bold 8px Inter';ctx.textAlign='center';
    ctx.fillText('ESP32',x+w/2,chipY+chipH/2-2);
    ctx.fillStyle='#bbb';ctx.font='6px JetBrains Mono';
    ctx.fillText('WROOM-32',x+w/2,chipY+chipH/2+8);
    // Antenna trace (meander)
    ctx.strokeStyle='rgba(200,180,100,0.4)';ctx.lineWidth=1;
    for(let i=0;i<6;i++){
        const ay=chipY+chipH+4+i*5;
        ctx.beginPath();ctx.moveTo(x+10,ay);ctx.lineTo(x+w-10,ay);ctx.stroke();
    }
    ctx.fillStyle='rgba(255,255,255,0.15)';ctx.font='5px JetBrains Mono';
    ctx.fillText('ANTENNA',x+w/2,chipY+chipH+38);
    // Power LED
    ctx.fillStyle='#e53935';ctx.beginPath();ctx.arc(x+12,y+40,3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(229,57,53,0.15)';ctx.beginPath();ctx.arc(x+12,y+40,7,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.2)';ctx.font='5px JetBrains Mono';ctx.fillText('PWR',x+12,y+50);
    // Blue LED
    ctx.fillStyle='#1e88e5';ctx.beginPath();ctx.arc(x+w-12,y+40,3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(30,136,229,0.15)';ctx.beginPath();ctx.arc(x+w-12,y+40,7,0,Math.PI*2);ctx.fill();
    // Reset button
    rRect(x+w/2-6,y+h-40,12,8,2,'#555','#333',1);
    ctx.fillStyle='rgba(255,255,255,0.08)';ctx.fillRect(x+w/2-5,y+h-39,10,3);
    ctx.fillStyle='rgba(255,255,255,0.25)';ctx.font='5px JetBrains Mono';
    ctx.fillText('RST',x+w/2,y+h-28);
    // Boot button
    rRect(x+w/2-6,y+h-55,12,8,2,'#555','#333',1);
    ctx.fillStyle='rgba(255,255,255,0.25)';ctx.font='5px JetBrains Mono';
    ctx.fillText('BOOT',x+w/2,y+h-60);
    // Silkscreen 'ESP32 DevKit V1' label
    ctx.fillStyle='rgba(255,255,255,0.5)';ctx.font='bold 7px Inter';
    ctx.fillText('ESP32 DevKit V1',x+w/2,y+h-12);
    // SMD components detail
    for(let i=0;i<4;i++){
        rRect(x+8+i*11,y+25,6,3,0.5,'#3e2723',null);
    }
    // Pin headers
    const pinsL=['3V3','GND','D15','D2','D4','RX2','TX2','D5','D18','D19','D21','D22','D23'];
    const pinsR=['VIN','GND','D13','D12','D14','D27','D26','D25','D33','D32','D35','D34','VN'];
    const ps=y+22, pg=18;
    pinHeader(x-1,ps,pinsL.length,'v',pinsL,'left');
    pinHeader(x+w+1,ps,pinsR.length,'v',pinsR,'right');

    regHit(x,y,w,h,'ESP32 DevKit V1',
        'Dual-core Xtensa LX6 @ 240MHz\nWi-Fi 802.11 b/g/n + BLE 4.2\n520KB SRAM · 4MB Flash\n34 programmable GPIOs\nGPIO 4→DHT · 34→MQ135 · 35→LDR\n27→IR · 16-19→Relay IN1-IN4');
    return {x,y,w,h,ps,pg,pinsL,pinsR};
}

// ======== DHT11 SENSOR ========
function drawDHT11(x,y){
    const w=90,h=72;
    shadow(x,y,w,h,6,10);
    // PCB
    rRect(x,y,w,h,6,grad(x,y,x,y+h,[[0,'#2e8b37'],[0.5,'#267a30'],[1,'#1e6427']]),'#1a5720',2);
    // Solder pads at edges
    for(let i=0;i<3;i++){ctx.fillStyle='#c8a415';ctx.fillRect(x+18+i*22,y+h-4,10,6);}
    // DHT11 blue housing
    rRect(x+12,y+8,w-24,h-28,4,
        grad(x+12,y+8,x+12,y+h-20,[[0,'#5eb1e5'],[0.4,'#4a9fd4'],[0.8,'#3d8dc2'],[1,'#3682b8']]),
        '#2e79ad',1.5);
    // Grid vents (realistic)
    ctx.strokeStyle='rgba(0,0,0,0.15)';ctx.lineWidth=0.8;
    for(let r=0;r<4;r++){for(let c=0;c<5;c++){
        ctx.strokeRect(x+18+c*12,y+14+r*9,8,5);
    }}
    // 3D highlight on housing
    ctx.fillStyle='rgba(255,255,255,0.12)';ctx.fillRect(x+14,y+10,w-28,4);
    // Chip label
    ctx.fillStyle='#fff';ctx.font='bold 10px Inter';ctx.textAlign='center';
    ctx.fillText('DHT11',x+w/2,y+h-24);
    ctx.fillStyle='rgba(255,255,255,0.5)';ctx.font='7px JetBrains Mono';
    ctx.fillText('TEMP+HUM',x+w/2,y+h-14);
    // Pins
    pinHeader(x+23,y+h+4,3,'h',['VCC','DATA','GND'],'bottom');
    regHit(x,y,w,h,'DHT11 Temperature & Humidity',
        'DATA → GPIO 4\nVCC → 3.3V · GND → GND\nRange: 0-50°C / 20-90% RH\n10kΩ pull-up on DATA line');
    return {x,y,w,h};
}

// ======== MQ-135 ========
function drawMQ135(x,y){
    const w=90,h=80;
    shadow(x,y,w,h,6,10);
    // PCB
    rRect(x,y,w,h,6,grad(x,y,x,y+h,[[0,'#7b1fa2'],[0.5,'#6a1b9a'],[1,'#5c1590']]),'#4a1178',2);
    // Copper traces
    ctx.strokeStyle='rgba(200,160,80,0.15)';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(x+10,y+h-10);ctx.lineTo(x+w/2,y+h/2);ctx.lineTo(x+w-10,y+h-10);ctx.stroke();
    // Sensor cylinder (metal can)
    const cx=x+w/2, cy=y+30;
    // Base plate
    ctx.fillStyle='#aaa';ctx.beginPath();ctx.ellipse(cx,cy+12,22,6,0,0,Math.PI*2);ctx.fill();
    // Cylinder body
    const cylG=grad(cx-20,cy,cx+20,cy,[[0,'#888'],[0.3,'#ccc'],[0.5,'#ddd'],[0.7,'#bbb'],[1,'#777']]);
    ctx.fillStyle=cylG;ctx.fillRect(cx-20,cy-10,40,22);
    // Top cap (mesh)
    ctx.fillStyle='#999';ctx.beginPath();ctx.ellipse(cx,cy-10,20,6,0,0,Math.PI*2);ctx.fill();
    // Mesh pattern
    ctx.strokeStyle='rgba(0,0,0,0.2)';ctx.lineWidth=0.5;
    for(let i=-3;i<=3;i++){
        ctx.beginPath();ctx.moveTo(cx+i*5,cy-14);ctx.lineTo(cx+i*5,cy-6);ctx.stroke();
        ctx.beginPath();ctx.moveTo(cx-15,cy-10+i*1.5);ctx.lineTo(cx+15,cy-10+i*1.5);ctx.stroke();
    }
    // Highlight
    ctx.fillStyle='rgba(255,255,255,0.15)';ctx.beginPath();ctx.ellipse(cx-5,cy-12,8,3,0,0,Math.PI*2);ctx.fill();
    // Heater pins underneath
    ctx.fillStyle='#c8a415';
    [cx-12,cx-4,cx+4,cx+12].forEach(px=>{ctx.beginPath();ctx.arc(px,cy+16,1.5,0,Math.PI*2);ctx.fill();});
    // Potentiometer
    rRect(x+w-22,y+h-22,14,14,2,'#333','#222',1);
    ctx.fillStyle='#eee';ctx.beginPath();ctx.arc(x+w-15,y+h-15,3,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#999';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(x+w-15,y+h-18);ctx.lineTo(x+w-15,y+h-15);ctx.stroke();
    // LED
    ctx.fillStyle='#4caf50';ctx.beginPath();ctx.arc(x+12,y+h-14,3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(76,175,80,0.15)';ctx.beginPath();ctx.arc(x+12,y+h-14,6,0,Math.PI*2);ctx.fill();
    // Labels
    ctx.fillStyle='#fff';ctx.font='bold 10px Inter';ctx.textAlign='center';
    ctx.fillText('MQ-135',x+w/2,y+h-4);
    // Pins
    pinHeader(x+12,y+h+4,4,'h',['VCC','AO','DO','GND'],'bottom');
    regHit(x,y,w,h,'MQ-135 Air Quality Sensor',
        'AO → GPIO 34 (ADC1_CH6)\nVCC → 5V · GND → GND\nDetects: CO2, NH3, Benzene,\nSmoke, Alcohol\nWarm-up time: 24h (optimal)');
    return {x,y,w,h};
}

// ======== LDR MODULE ========
function drawLDR(x,y){
    const w=78,h=60;
    shadow(x,y,w,h,5,8);
    rRect(x,y,w,h,5,grad(x,y,x,y+h,[[0,'#f57c00'],[0.5,'#e65100'],[1,'#bf360c']]),'#a43000',2);
    // LDR component (photoresistor)
    const lx=x+w/2, ly=y+22;
    ctx.fillStyle='#c62828';ctx.beginPath();ctx.arc(lx,ly,12,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=grad(lx-8,ly-8,lx+8,ly+8,[[0,'#e57373'],[0.5,'#c62828'],[1,'#8e0000']]);
    ctx.beginPath();ctx.arc(lx,ly,10,0,Math.PI*2);ctx.fill();
    // Squiggly line pattern
    ctx.strokeStyle='rgba(255,200,100,0.5)';ctx.lineWidth=0.8;
    ctx.beginPath();
    for(let a=0;a<Math.PI*4;a+=0.1){
        const r=3+a*1.2;
        ctx.lineTo(lx+Math.cos(a)*r*0.4,ly+Math.sin(a)*r*0.4);
    }
    ctx.stroke();
    // Light rays symbol
    ctx.strokeStyle='rgba(255,255,255,0.3)';ctx.lineWidth=1;
    for(let a=0;a<6;a++){
        const angle=a*Math.PI/3;
        ctx.beginPath();
        ctx.moveTo(lx+Math.cos(angle)*14,ly+Math.sin(angle)*14);
        ctx.lineTo(lx+Math.cos(angle)*18,ly+Math.sin(angle)*18);
        ctx.stroke();
    }
    // Potentiometer
    rRect(x+6,y+h-18,12,12,2,'#333','#222',1);
    ctx.fillStyle='#ddd';ctx.beginPath();ctx.arc(x+12,y+h-12,3,0,Math.PI*2);ctx.fill();
    // LED indicators
    ctx.fillStyle='#4caf50';ctx.beginPath();ctx.arc(x+w-12,y+h-12,2.5,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#f44336';ctx.beginPath();ctx.arc(x+w-22,y+h-12,2.5,0,Math.PI*2);ctx.fill();
    // Label
    ctx.fillStyle='#fff';ctx.font='bold 9px Inter';ctx.textAlign='center';
    ctx.fillText('LDR Module',x+w/2,y+h-4);
    // Pins
    pinHeader(x+10,y+h+4,4,'h',['VCC','AO','DO','GND'],'bottom');
    regHit(x,y,w,h,'LDR Light Sensor Module',
        'AO → GPIO 35 (ADC1_CH7)\nVCC → 3.3V · GND → GND\nPhotoresistor-based\nAdjustable sensitivity via pot');
    return {x,y,w,h};
}

// ======== IR SENSOR ========
function drawIR(x,y){
    const w=78,h=60;
    shadow(x,y,w,h,5,8);
    rRect(x,y,w,h,5,grad(x,y,x,y+h,[[0,'#00a0b0'],[0.5,'#00838f'],[1,'#006064']]),'#004d54',2);
    // IR TX LED (clear/blue)
    const txX=x+22, txY=y+22;
    ctx.fillStyle='rgba(200,220,255,0.4)';ctx.beginPath();ctx.arc(txX,txY,9,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=radGrad(txX,txY,0,8,[[0,'rgba(255,255,255,0.5)'],[0.5,'rgba(180,200,255,0.3)'],[1,'rgba(100,150,255,0.1)']]);
    ctx.beginPath();ctx.arc(txX,txY,8,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='rgba(150,180,255,0.5)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(txX,txY,8,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.3)';ctx.font='5px JetBrains Mono';ctx.textAlign='center';ctx.fillText('TX',txX,txY+3);
    // IR RX LED (black)
    const rxX=x+w-22, rxY=y+22;
    ctx.fillStyle='#222';ctx.beginPath();ctx.arc(rxX,rxY,8,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=radGrad(rxX,rxY,0,8,[[0,'#444'],[0.5,'#222'],[1,'#111']]);
    ctx.beginPath();ctx.arc(rxX,rxY,7,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.15)';ctx.beginPath();ctx.arc(rxX-2,rxY-2,2.5,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.3)';ctx.font='5px JetBrains Mono';ctx.fillText('RX',rxX,rxY+3);
    // IR waves between TX/RX
    ctx.strokeStyle='rgba(255,100,100,0.2)';ctx.lineWidth=1;
    for(let i=1;i<=3;i++){
        ctx.beginPath();ctx.arc(txX+10,txY,i*6,-.5,.5);ctx.stroke();
    }
    // Potentiometer
    rRect(x+w/2-6,y+h-18,12,12,2,'#333','#222',1);
    ctx.fillStyle='#ddd';ctx.beginPath();ctx.arc(x+w/2,y+h-12,3,0,Math.PI*2);ctx.fill();
    // LED
    ctx.fillStyle='#4caf50';ctx.beginPath();ctx.arc(x+12,y+h-12,2.5,0,Math.PI*2);ctx.fill();
    // Label
    ctx.fillStyle='#fff';ctx.font='bold 9px Inter';ctx.textAlign='center';
    ctx.fillText('IR Sensor',x+w/2,y+h-4);
    // Pins
    pinHeader(x+15,y+h+4,3,'h',['VCC','OUT','GND'],'bottom');
    regHit(x,y,w,h,'IR Proximity/Motion Sensor',
        'OUT → GPIO 27 (Digital)\nVCC → 3.3V · GND → GND\nTX: IR emitter · RX: IR receiver\nAdjustable range via potentiometer');
    return {x,y,w,h};
}
