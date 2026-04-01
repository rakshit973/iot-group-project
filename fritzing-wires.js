// ======== WIRES, RELAY, ESP-CAM, BATTERY ========

// ---- WIRE DRAWING (smooth, 3D) ----
function drawWire(points, color, thickness){
    const t=thickness||2.5;
    // Wire shadow
    ctx.save();
    ctx.strokeStyle='rgba(0,0,0,0.12)';ctx.lineWidth=t+2;ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(points[0][0]+2,points[0][1]+2);
    for(let i=1;i<points.length;i++) ctx.lineTo(points[i][0]+2,points[i][1]+2);
    ctx.stroke();ctx.restore();
    // Main wire
    ctx.strokeStyle=color;ctx.lineWidth=t;ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++) ctx.lineTo(points[i][0],points[i][1]);
    ctx.stroke();
    // Highlight (lighter stripe)
    ctx.strokeStyle='rgba(255,255,255,0.18)';ctx.lineWidth=t*0.35;
    ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]-1);
    for(let i=1;i<points.length;i++) ctx.lineTo(points[i][0],points[i][1]-1);
    ctx.stroke();
    // Solder dots
    [points[0],points[points.length-1]].forEach(p=>{
        ctx.fillStyle=color;ctx.beginPath();ctx.arc(p[0],p[1],t*1.2,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='rgba(255,255,255,0.2)';ctx.beginPath();ctx.arc(p[0]-1,p[1]-1,t*0.5,0,Math.PI*2);ctx.fill();
    });
}

// ======== 4CH RELAY MODULE ========
function drawRelay(x,y){
    const w=300,h=210;
    shadow(x,y,w,h,8,16);
    // PCB base
    rRect(x,y,w,h,8,grad(x,y,x,y+h,[[0,'#1565c0'],[0.3,'#0d47a1'],[0.7,'#0a3d8f'],[1,'#083378']]),'#062960',2);
    // PCB copper traces
    ctx.globalAlpha=0.05;
    for(let i=0;i<w;i+=5){ctx.fillStyle='#c8a415';ctx.fillRect(x+i,y,2,h);}
    ctx.globalAlpha=1;
    // Mounting holes
    [[12,12],[w-12,12],[12,h-12],[w-12,h-12]].forEach(([mx,my])=>{
        ctx.fillStyle='#aaa';ctx.beginPath();ctx.arc(x+mx,y+my,5,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#555';ctx.beginPath();ctx.arc(x+mx,y+my,3,0,Math.PI*2);ctx.fill();
    });

    // 4 Relay units
    for(let i=0;i<4;i++){
        const rx=x+18+i*68, ry=y+22;
        // Relay body (blue cube)
        shadow(rx,ry,55,75,4,6,'rgba(0,0,0,0.2)');
        const rbg=grad(rx,ry,rx+55,ry+75,[[0,'#2979ff'],[0.3,'#1565c0'],[0.7,'#0d47a1'],[1,'#0a3d8f']]);
        rRect(rx,ry,55,75,4,rbg,'#083378',1.5);
        // 3D top face
        ctx.fillStyle='rgba(255,255,255,0.08)';ctx.fillRect(rx+2,ry+2,51,4);
        // Relay label
        ctx.fillStyle='#fff';ctx.font='bold 11px Inter';ctx.textAlign='center';
        ctx.fillText('SRD-05VDC',rx+27,ry+28);
        ctx.font='9px JetBrains Mono';ctx.fillStyle='rgba(255,255,255,0.6)';
        ctx.fillText(`CH${i+1}`,rx+27,ry+42);
        ctx.fillText('10A 250VAC',rx+27,ry+55);
        // LED indicator
        const ledG=radGrad(rx+27,ry+66,0,5,[[0,'#4caf50'],[0.5,'#2e7d32'],[1,'rgba(46,125,50,0)']]);
        ctx.fillStyle=ledG;ctx.beginPath();ctx.arc(rx+27,ry+66,5,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#66bb6a';ctx.beginPath();ctx.arc(rx+27,ry+66,3,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='rgba(255,255,255,0.3)';ctx.beginPath();ctx.arc(rx+26,ry+65,1.2,0,Math.PI*2);ctx.fill();
        // Terminal blocks on top (3D screw terminals)
        for(let t=0;t<3;t++){
            const tx=rx+6+t*18, ty=ry-18;
            // Block body
            rRect(tx,ty,14,18,2,grad(tx,ty,tx,ty+18,[[0,'#555'],[0.5,'#444'],[1,'#333']]),'#222',1);
            // Screw head
            ctx.fillStyle='#888';ctx.beginPath();ctx.arc(tx+7,ty+5,4,0,Math.PI*2);ctx.fill();
            ctx.fillStyle='#666';ctx.beginPath();ctx.arc(tx+7,ty+5,3,0,Math.PI*2);ctx.fill();
            // Screw slot
            ctx.strokeStyle='#444';ctx.lineWidth=1;
            ctx.beginPath();ctx.moveTo(tx+4,ty+5);ctx.lineTo(tx+10,ty+5);ctx.stroke();
            // Wire hole
            ctx.fillStyle='#222';ctx.fillRect(tx+2,ty+11,10,5);
        }
        // Terminal labels
        ctx.fillStyle='rgba(255,255,255,0.4)';ctx.font='6px JetBrains Mono';ctx.textAlign='center';
        ['NC','COM','NO'].forEach((l,t)=>ctx.fillText(l,rx+13+t*18,ry-20));
        // Optocoupler IC
        rRect(rx+3,ry+75,15,10,1,'#111','#333',0.5);
        ctx.fillStyle='#666';ctx.beginPath();ctx.arc(rx+4,ry+80,1.5,0,Math.PI*2);ctx.fill();
    }
    // Title on PCB
    ctx.fillStyle='rgba(255,255,255,0.7)';ctx.font='bold 14px Inter';ctx.textAlign='center';
    ctx.fillText('4-CHANNEL RELAY MODULE',x+w/2,y+h-38);
    ctx.fillStyle='rgba(255,255,255,0.4)';ctx.font='10px JetBrains Mono';
    ctx.fillText('5V · Active Low · Optocoupled',x+w/2,y+h-22);
    // Input pin header
    const pins=['VCC','GND','IN1','IN2','IN3','IN4'];
    const pinStartX=x+30;
    pins.forEach((p,i)=>{
        const px=pinStartX+i*42;
        // Pin header housing
        rRect(px-6,y+h-4,12,12,2,'#333','#222',1);
        ctx.fillStyle='#c8a415';ctx.beginPath();ctx.arc(px,y+h+2,3,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#444';ctx.font='bold 7px JetBrains Mono';ctx.textAlign='center';
        ctx.fillText(p,px,y+h+18);
    });
    // Appliance labels on top
    const apps=['💡 LIGHT','🌀 FAN','❄️ AC','📽️ PROJ'];
    ctx.font='bold 9px Inter';ctx.textAlign='center';
    apps.forEach((a,i)=>{
        ctx.fillStyle='#1a237e';ctx.fillText(a,x+45+i*68,y-8);
    });
    regHit(x,y,w,h,'4-Channel Relay Module',
        'SRD-05VDC-SL-C Relays\nIN1→GPIO 16 (Light) · IN2→GPIO 17 (Fan)\nIN3→GPIO 18 (AC) · IN4→GPIO 19 (Projector)\nVCC→5V · GND→GND · Active LOW\nOptocoupled isolation\nMax: 10A @ 250VAC per channel');
    return {x,y,w,h,pinStartX};
}

// ======== ESP-CAM ========
function drawESPCAM(x,y){
    const w=100,h=140;
    shadow(x,y,w,h,6,12);
    // PCB
    rRect(x,y,w,h,6,grad(x,y,x,y+h,[[0,'#c62828'],[0.3,'#b71c1c'],[0.7,'#a01515'],[1,'#8e0000']]),'#6d0000',2);
    // PCB traces
    ctx.globalAlpha=0.05;
    for(let i=0;i<w;i+=4){ctx.fillStyle='#c8a415';ctx.fillRect(x+i,y,1.5,h);}
    ctx.globalAlpha=1;
    // ESP32 chip on back
    rRect(x+10,y+90,35,30,3,'#333','#222',1);
    const sg=grad(x+10,y+90,x+10,y+120,[[0,'#777'],[0.3,'#aaa'],[0.7,'#888'],[1,'#666']]);
    rRect(x+12,y+92,31,26,2,sg,'#555',0.5);
    ctx.fillStyle='#ccc';ctx.font='5px JetBrains Mono';ctx.textAlign='center';
    ctx.fillText('ESP32-S',x+27,y+107);
    // Camera module
    const cx=x+w/2, cy=y+42;
    // Camera PCB
    rRect(cx-24,cy-28,48,56,4,'#2a2a2a','#111',1.5);
    // Flex cable connector
    rRect(cx-18,cy+28,36,8,1,'#333','#222',1);
    // Lens barrel (outer)
    ctx.fillStyle=radGrad(cx,cy,0,22,[[0,'#444'],[0.5,'#333'],[0.8,'#222'],[1,'#111']]);
    ctx.beginPath();ctx.arc(cx,cy,20,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#555';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy,20,0,Math.PI*2);ctx.stroke();
    // Lens rings
    ctx.strokeStyle='rgba(255,255,255,0.08)';ctx.lineWidth=0.5;
    [18,16,14].forEach(r=>{ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();});
    // Inner lens (glass)
    ctx.fillStyle=radGrad(cx,cy,0,12,[[0,'#3f51b5'],[0.3,'#283593'],[0.6,'#1a237e'],[1,'#0d1550']]);
    ctx.beginPath();ctx.arc(cx,cy,12,0,Math.PI*2);ctx.fill();
    // Iris blades
    ctx.strokeStyle='rgba(0,0,0,0.3)';ctx.lineWidth=0.5;
    for(let a=0;a<8;a++){
        const angle=a*Math.PI/4;
        ctx.beginPath();
        ctx.arc(cx+Math.cos(angle)*6,cy+Math.sin(angle)*6,6,angle-0.3,angle+0.3);
        ctx.stroke();
    }
    // Lens center reflection
    ctx.fillStyle=radGrad(cx-3,cy-3,0,6,[[0,'rgba(255,255,255,0.3)'],[1,'rgba(255,255,255,0)']]);
    ctx.beginPath();ctx.arc(cx-3,cy-3,5,0,Math.PI*2);ctx.fill();
    // Second smaller reflection
    ctx.fillStyle='rgba(255,255,255,0.15)';ctx.beginPath();ctx.arc(cx+4,cy+5,2,0,Math.PI*2);ctx.fill();
    // Flash LED
    ctx.fillStyle='#fdd835';ctx.beginPath();ctx.arc(x+w-15,y+15,5,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=radGrad(x+w-15,y+15,0,8,[[0,'rgba(253,216,53,0.3)'],[1,'rgba(253,216,53,0)']]);
    ctx.beginPath();ctx.arc(x+w-15,y+15,8,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.2)';ctx.font='5px JetBrains Mono';ctx.textAlign='center';
    ctx.fillText('FLASH',x+w-15,y+28);
    // Status LED
    ctx.fillStyle='#e53935';ctx.beginPath();ctx.arc(x+15,y+15,3,0,Math.PI*2);ctx.fill();
    // Labels
    ctx.fillStyle='#fff';ctx.font='bold 11px Inter';ctx.textAlign='center';
    ctx.fillText('ESP32-CAM',x+w/2,y+h-20);
    ctx.fillStyle='rgba(255,255,255,0.5)';ctx.font='8px JetBrains Mono';
    ctx.fillText('AI-Thinker · OV2640',x+w/2,y+h-8);
    // Pin headers
    pinHeader(x+15,y+h+4,4,'h',['5V','GND','TX','RX'],'bottom');
    regHit(x,y,w,h,'ESP32-CAM (AI-Thinker)',
        'OV2640 2MP Camera\nSerial: TX→RX2 · RX→TX2 (ESP32)\nVCC→5V · GND→GND\nBuilt-in flash LED\nJPEG streaming over Wi-Fi\nMicroSD card slot on back');
    return {x,y,w,h};
}

// ======== BATTERY + REGULATOR ========
function drawBattery(x,y){
    const w=120,h=70;
    shadow(x,y,w,h,8,10);
    // Battery body
    rRect(x,y,w,h,8,grad(x,y,x,y+h,[[0,'#546e7a'],[0.3,'#455a64'],[0.7,'#37474f'],[1,'#263238']]),'#1a2025',2);
    // 3D top highlight
    ctx.fillStyle='rgba(255,255,255,0.06)';ctx.fillRect(x+4,y+2,w-8,4);
    // Cell pattern inside
    rRect(x+8,y+10,w/2-12,h-20,4,grad(x+8,y+10,x+8,y+h-10,[[0,'#5c7080'],[1,'#3e515c']]),'#2c3e46',1);
    rRect(x+w/2+4,y+10,w/2-12,h-20,4,grad(x+w/2+4,y+10,x+w/2+4,y+h-10,[[0,'#5c7080'],[1,'#3e515c']]),'#2c3e46',1);
    ctx.fillStyle='rgba(255,255,255,0.1)';ctx.font='6px JetBrains Mono';ctx.textAlign='center';
    ctx.fillText('3.7V',x+w/4,y+h/2+2);ctx.fillText('3.7V',x+3*w/4,y+h/2+2);
    // + terminal nub
    rRect(x+w,y+18,10,12,2,grad(x+w,y+18,x+w+10,y+30,[[0,'#e53935'],[1,'#b71c1c']]),'#8e0000',1);
    ctx.fillStyle='#fff';ctx.font='bold 10px Inter';ctx.textAlign='center';ctx.fillText('+',x+w+5,y+28);
    // - terminal nub
    rRect(x+w,y+40,10,12,2,grad(x+w,y+40,x+w+10,y+52,[[0,'#555'],[1,'#333']]),'#222',1);
    ctx.fillStyle='#fff';ctx.fillText('−',x+w+5,y+50);
    // Labels
    ctx.fillStyle='#fff';ctx.font='bold 11px Inter';ctx.textAlign='center';
    ctx.fillText('Li-Ion Battery',x+w/2,y+h-8);
    ctx.fillStyle='rgba(255,255,255,0.5)';ctx.font='8px JetBrains Mono';
    ctx.fillText('7.4V 2200mAh',x+w/2,y+h+6);
    // Voltage regulator
    const vrX=x+w+28, vrY=y+8;
    shadow(vrX,vrY,65,54,5,8);
    rRect(vrX,vrY,65,54,5,grad(vrX,vrY,vrX,vrY+54,[[0,'#607d8b'],[0.5,'#546e7a'],[1,'#455a64']]),'#37474f',1.5);
    // Heat tab
    rRect(vrX+8,vrY+6,49,20,3,grad(vrX+8,vrY+6,vrX+8,vrY+26,[[0,'#bbb'],[0.3,'#ddd'],[0.5,'#ccc'],[1,'#aaa']]),'#999',1);
    ctx.fillStyle='#666';ctx.font='bold 6px JetBrains Mono';ctx.textAlign='center';
    ctx.fillText('AMS1117',vrX+32,vrY+19);
    // Capacitors
    rRect(vrX+5,vrY+32,8,14,1,'#2e7d32','#1b5e20',0.5);
    ctx.fillStyle='rgba(255,255,255,0.1)';ctx.font='4px JetBrains Mono';ctx.fillText('100μF',vrX+9,vrY+40);
    rRect(vrX+52,vrY+32,8,14,1,'#1565c0','#0d47a1',0.5);
    // Labels  
    ctx.fillStyle='#fff';ctx.font='bold 8px Inter';ctx.textAlign='center';
    ctx.fillText('Voltage Reg',vrX+32,vrY+52);
    ctx.fillStyle='rgba(255,255,255,0.5)';ctx.font='7px JetBrains Mono';
    ctx.fillText('7.4V→5V/3.3V',vrX+32,vrY+64);
    // Output pins
    pinHeader(vrX+20,vrY+54+4,3,'h',['5V','3V3','GND'],'bottom');

    regHit(x,y,w+100,h+10,'Battery + Voltage Regulator',
        '2S Li-Ion 7.4V 2200mAh\nAMS1117 LDO Regulator\nOutputs: 5V (relay, MQ135)\n3.3V (ESP32, sensors)\nMax output: 800mA');
    return {x,y,w,h,vrX,vrY};
}

// ======== PIN TABLE ========
function drawPinTable(x,y){
    const w=400, rows=[
        ['DHT11 DATA','DATA','GPIO 4 (D4)'],
        ['DHT11 VCC','VCC','3.3V'],
        ['MQ-135 AO','AO','GPIO 34 (ADC)'],
        ['MQ-135 VCC','VCC','5V'],
        ['LDR AO','AO','GPIO 35 (ADC)'],
        ['LDR VCC','VCC','3.3V'],
        ['IR Sensor OUT','OUT','GPIO 27'],
        ['IR Sensor VCC','VCC','3.3V'],
        ['Relay IN1','IN1','GPIO 16 (Light)'],
        ['Relay IN2','IN2','GPIO 17 (Fan)'],
        ['Relay IN3','IN3','GPIO 18 (AC)'],
        ['Relay IN4','IN4','GPIO 19 (Projector)'],
        ['Relay VCC','VCC','5V'],
        ['ESP-CAM TX','U0TXD','RX2 (ESP32)'],
        ['ESP-CAM RX','U0RXD','TX2 (ESP32)'],
    ];
    const h=50+rows.length*18;
    shadow(x,y,w,h,8,8,'rgba(0,0,0,0.1)');
    rRect(x,y,w,h,8,'#fff','#e0e0e0',1.5);
    ctx.fillStyle='#1a237e';ctx.font='bold 13px Inter';ctx.textAlign='left';
    ctx.fillText('📌 Pin Assignment Table',x+16,y+28);
    // Header
    ctx.fillStyle='#e8eaf6';ctx.fillRect(x+8,y+38,w-16,20);
    const colX=[x+18,x+170,x+290];
    ctx.fillStyle='#1a237e';ctx.font='bold 9px Inter';
    ['Component','Pin','ESP32 GPIO'].forEach((h,i)=>ctx.fillText(h,colX[i],y+52));
    // Rows
    ctx.font='9px JetBrains Mono';
    rows.forEach((r,i)=>{
        const ry=y+70+i*18;
        if(i%2===0){ctx.fillStyle='#f8f8f8';ctx.fillRect(x+8,ry-11,w-16,18);}
        ctx.fillStyle='#333';r.forEach((c,j)=>ctx.fillText(c,colX[j],ry));
    });
}

// ======== WIRING NOTES ========
function drawNotes(x,y){
    const w=420,h=220;
    shadow(x,y,w,h,8,6,'rgba(0,0,0,0.08)');
    rRect(x,y,w,h,8,'#fff3e0','#ffe0b2',1.5);
    ctx.fillStyle='#e65100';ctx.font='bold 13px Inter';ctx.textAlign='left';
    ctx.fillText('⚠️  Important Wiring Notes',x+16,y+26);
    ctx.font='10px Inter';ctx.fillStyle='#4e342e';
    const notes=[
        '• ESP32 operates at 3.3V logic — never apply 5V to GPIO!',
        '• MQ-135 needs 5V VCC but AO output is 0-3.3V safe',
        '• 4CH Relay is ACTIVE LOW (LOW signal = relay ON)',
        '• DHT11: 10kΩ pull-up on DATA (some modules have built-in)',
        '• IR sensor: adjust potentiometer for detection range',
        '• ESP-CAM shares UART with relay — use separate serial bus',
        '• Battery: use AMS1117 or similar LDO regulator',
        '• Connect ALL GND lines to common ground rail',
        '• Use breadboard power rails for cleaner wiring',
        '• Max relay load: 10A @ 250VAC per channel',
    ];
    notes.forEach((n,i)=>ctx.fillText(n,x+16,y+50+i*17));
}

// ======== APPLIANCES BOX ========
function drawAppliances(x,y){
    const w=280,h=180;
    shadow(x,y,w,h,8,8,'rgba(0,0,0,0.1)');
    rRect(x,y,w,h,8,'#e3f2fd','#90caf9',1.5);
    ctx.fillStyle='#0d47a1';ctx.font='bold 13px Inter';ctx.textAlign='center';
    ctx.fillText('🏠 Classroom Appliances (AC Mains)',x+w/2,y+26);
    const items=[
        {icon:'💡',name:'LED Panel Lights',ch:'Relay CH1 (NO terminal)',y:y+55},
        {icon:'🌀',name:'Ceiling Fan (220V)',ch:'Relay CH2 (NO terminal)',y:y+90},
        {icon:'❄️',name:'Split AC Unit',ch:'Relay CH3 (NO terminal)',y:y+125},
        {icon:'📽️',name:'Smart Projector',ch:'Relay CH4 (NO terminal)',y:y+160},
    ];
    items.forEach(a=>{
        ctx.font='22px sans-serif';ctx.textAlign='left';ctx.fillText(a.icon,x+16,a.y);
        ctx.font='bold 11px Inter';ctx.fillStyle='#1a237e';ctx.fillText(a.name,x+48,a.y-4);
        ctx.font='9px JetBrains Mono';ctx.fillStyle='#5c6bc0';ctx.fillText(a.ch,x+48,a.y+10);
    });
    regHit(x,y,w,h,'Classroom Appliances',
        'Connected via relay NO terminals\nRelay switches AC mains power\n⚠️ High voltage — use proper insulation!');
    return {x,y,w,h};
}
