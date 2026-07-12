import React, { useState, useRef, useEffect } from 'react';
import { Image as ImageIcon, Grid, PenTool, Upload, Type, Palette } from 'lucide-react';

// 테마 타입 정의 (TypeScript 규칙)
type ThemeType = {
  name: string; text: string; bg: string; bgBorder: string; icon: string; outline: string; activeText: string; activeBorder: string; darkText: string; accent: string; appBg: string;
};

const THEMES: Record<string, ThemeType> = {
  indigo: { name: '인디고', text: 'text-indigo-600', bg: 'bg-indigo-50', bgBorder: 'border-indigo-100', icon: 'text-indigo-500', outline: 'outline-indigo-500', activeText: 'text-indigo-700', activeBorder: 'border-indigo-600', darkText: 'text-indigo-900', accent: 'accent-indigo-600', appBg: 'bg-indigo-50/50' },
  rose: { name: '로즈', text: 'text-rose-600', bg: 'bg-rose-50', bgBorder: 'border-rose-100', icon: 'text-rose-500', outline: 'outline-rose-500', activeText: 'text-rose-700', activeBorder: 'border-rose-600', darkText: 'text-rose-900', accent: 'accent-rose-600', appBg: 'bg-rose-50/50' },
  teal: { name: '민트', text: 'text-teal-600', bg: 'bg-teal-50', bgBorder: 'border-teal-100', icon: 'text-teal-500', outline: 'outline-teal-500', activeText: 'text-teal-700', activeBorder: 'border-teal-600', darkText: 'text-teal-900', accent: 'accent-teal-600', appBg: 'bg-teal-50/50' },
  amber: { name: '코랄', text: 'text-orange-600', bg: 'bg-orange-50', bgBorder: 'border-orange-100', icon: 'text-orange-500', outline: 'outline-orange-500', activeText: 'text-orange-700', activeBorder: 'border-orange-600', darkText: 'text-orange-900', accent: 'accent-orange-600', appBg: 'bg-orange-50/50' },
  gothic: { name: '고딕', text: 'text-slate-700', bg: 'bg-slate-200', bgBorder: 'border-slate-300', icon: 'text-slate-600', outline: 'outline-slate-500', activeText: 'text-slate-900', activeBorder: 'border-slate-800', darkText: 'text-slate-900', accent: 'accent-slate-700', appBg: 'bg-slate-100' },
  deepOcean: { name: '딥오션', text: 'text-cyan-700', bg: 'bg-cyan-100', bgBorder: 'border-cyan-200', icon: 'text-cyan-600', outline: 'outline-cyan-500', activeText: 'text-cyan-800', activeBorder: 'border-cyan-700', darkText: 'text-cyan-900', accent: 'accent-cyan-600', appBg: 'bg-sky-100' },
  matcha: { name: '말차', text: 'text-emerald-700', bg: 'bg-emerald-100', bgBorder: 'border-emerald-200', icon: 'text-emerald-600', outline: 'outline-emerald-500', activeText: 'text-emerald-800', activeBorder: 'border-emerald-600', darkText: 'text-emerald-900', accent: 'accent-emerald-600', appBg: 'bg-green-50' }
};

const KnitHelperApp = () => {
  const [activeTab, setActiveTab] = useState<string>('reader');
  const [currentTheme, setCurrentTheme] = useState<string>('indigo');

  const theme = THEMES[currentTheme];

  return (
    <div className={`min-h-screen ${theme.appBg} flex flex-col font-sans transition-colors duration-500`}>
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className={`flex items-center gap-2 ${theme.text}`}>
            <span className="text-2xl leading-none" role="img" aria-label="clover">🍀</span>
            <h1 className="text-xl font-bold tracking-tight">Keep..</h1>
          </div>
          <div className="flex items-center gap-4">
            <nav className="flex space-x-1">
              <TabButton active={activeTab === 'reader'} onClick={() => setActiveTab('reader')} icon={<ImageIcon size={18} />} text="도안 트래커" theme={theme} />
              <TabButton active={activeTab === 'maker'} onClick={() => setActiveTab('maker')} icon={<PenTool size={18} />} text="도안 메이커" theme={theme} />
              <TabButton active={activeTab === 'converter'} onClick={() => setActiveTab('converter')} icon={<Upload size={18} />} text="사진 변환" theme={theme} />
            </nav>
            {/* Theme Selector */}
            <div className="relative group">
              <button className={`p-2 rounded-full hover:bg-gray-100 ${theme.icon} transition`}>
                <Palette size={20} />
              </button>
              <div className="absolute right-0 top-full mt-2 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-2 hidden group-hover:block z-50">
                {Object.entries(THEMES).map(([key, t]) => (
                  <button 
                    key={key} 
                    onClick={() => setCurrentTheme(key)}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${currentTheme === key ? t.text + ' font-bold bg-gray-50' : 'text-gray-700'}`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-6">
        {activeTab === 'reader' && <PatternReader theme={theme} />}
        {activeTab === 'maker' && <PatternMaker theme={theme} />}
        {activeTab === 'converter' && <PhotoConverter theme={theme} />}
      </main>
    </div>
  );
};

// --- Tab 1: Pattern Reader (도안 트래커) ---
const PatternReader = ({ theme }: { theme: ThemeType }) => {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [currentRowIndex, setCurrentRowIndex] = useState<number>(0);
  const [gridCols, setGridCols] = useState<number>(43);
  const [gridRows, setGridRows] = useState<number>(115);
  const [rowInstructions, setRowInstructions] = useState<Array<{colorHex: string; count: number}>>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          setImage(img);
          setCurrentRowIndex(Math.floor(115 / 2));
        };
        if (event.target && typeof event.target.result === 'string') {
          img.src = event.target.result;
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const colorDistance = (c1: {r: number, g: number, b: number}, c2: {r: number, g: number, b: number}) => {
    return Math.sqrt(Math.pow(c2.r - c1.r, 2) + Math.pow(c2.g - c1.g, 2) + Math.pow(c2.b - c1.b, 2));
  };

  const rgbToHex = (r: number, g: number, b: number) => '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');

  const analyzeRow = (rowIndex: number, canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    if (!canvas || !ctx || gridCols <= 0 || gridRows <= 0) return;

    const cellWidth = canvas.width / gridCols;
    const cellHeight = canvas.height / gridRows;
    const yCenter = (rowIndex * cellHeight) + (cellHeight / 2);

    const colors: Array<{r: number, g: number, b: number}> = [];
    for (let c = 0; c < gridCols; c++) {
      const xCenter = (c * cellWidth) + (cellWidth / 2);
      const pixel = ctx.getImageData(xCenter, yCenter, 1, 1).data;
      colors.push({ r: pixel[0], g: pixel[1], b: pixel[2] });
    }

    const instructions: Array<{colorHex: string; count: number}> = [];
    if (colors.length > 0) {
      let currentColor = colors[0];
      let count = 1;
      const TOLERANCE = 100;

      for (let i = 1; i < colors.length; i++) {
        if (colorDistance(currentColor, colors[i]) < TOLERANCE) {
          count++;
        } else {
          instructions.push({ 
            colorHex: rgbToHex(currentColor.r, currentColor.g, currentColor.b), 
            count: count 
          });
          currentColor = colors[i];
          count = 1;
        }
      }
      instructions.push({ 
        colorHex: rgbToHex(currentColor.r, currentColor.g, currentColor.b), 
        count: count 
      });
    }
    setRowInstructions(instructions);
  };

  useEffect(() => {
    if (image && canvasRef.current && containerRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const containerWidth = containerRef.current.clientWidth;
      
      if (!ctx) return;

      const scale = containerWidth / image.width;
      canvas.width = image.width * scale;
      canvas.height = image.height * scale;

      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      analyzeRow(currentRowIndex, canvas, ctx);

      ctx.strokeStyle = 'rgba(255, 0, 0, 0.4)';
      ctx.lineWidth = 1;

      const cellWidth = canvas.width / gridCols;
      const cellHeight = canvas.height / gridRows;

      for (let c = 0; c <= gridCols; c++) {
        ctx.beginPath(); ctx.moveTo(c * cellWidth, 0); ctx.lineTo(c * cellWidth, canvas.height); ctx.stroke();
      }
      for (let r = 0; r <= gridRows; r++) {
        ctx.beginPath(); ctx.moveTo(0, r * cellHeight); ctx.lineTo(canvas.width, r * cellHeight); ctx.stroke();
      }

      const highlightY = currentRowIndex * cellHeight;
      ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
      ctx.fillRect(0, highlightY, canvas.width, cellHeight);
      
      ctx.strokeStyle = 'rgba(255, 0, 0, 0.8)';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, highlightY, canvas.width, cellHeight);
    }
  }, [image, currentRowIndex, gridCols, gridRows]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || gridRows <= 0) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const cellHeight = canvasRef.current.height / gridRows;
    const clickedRow = Math.floor(y / cellHeight);
    
    if (clickedRow >= 0 && clickedRow < gridRows) {
      setCurrentRowIndex(clickedRow);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-800 mb-2">도안 트래커 (자동 카운팅)</h2>
        <p className="text-gray-500 text-sm">도안 사진을 올리고 격자 수를 맞추면, 클릭한 줄의 콧수와 색상을 자동으로 세어줍니다.</p>
      </div>

      {!image ? (
        <div className="border-2 border-dashed border-gray-300 rounded-lg h-64 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition">
          <label className="cursor-pointer flex flex-col items-center">
            <Upload className={`w-8 h-8 ${theme.icon} mb-2`} />
            <span className="text-sm font-medium text-gray-700">도안 사진 업로드</span>
            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
          </label>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-gray-50 p-4 rounded-lg border border-gray-200 gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700 whitespace-nowrap">가로 모눈 수:</label>
                <input 
                  type="number" value={gridCols} onChange={e => setGridCols(Number(e.target.value))} 
                  className={`w-20 px-2 py-1 border rounded-md text-sm ${theme.outline}`} min="1" 
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700 whitespace-nowrap">세로 단 수:</label>
                <input 
                  type="number" value={gridRows} onChange={e => setGridRows(Number(e.target.value))} 
                  className={`w-20 px-2 py-1 border rounded-md text-sm ${theme.outline}`} min="1" 
                />
              </div>
            </div>
            <button onClick={() => setImage(null)} className="text-sm px-3 py-1 bg-white border border-gray-300 rounded-md text-red-500 hover:bg-red-50 font-medium whitespace-nowrap">
              새 도안 올리기
            </button>
          </div>
          <div className={`text-xs ${theme.text} font-medium px-1`}>
            💡 팁: 이미지에 겹쳐진 선(격자)이 원래 사진의 모눈과 일치하도록 숫자를 조금씩 조절해주세요! 그래야 정확히 세어줍니다.
          </div>

          <div ref={containerRef} className="w-full overflow-x-auto rounded-lg border border-gray-300 bg-gray-100 cursor-crosshair">
            <canvas 
              ref={canvasRef} 
              onClick={handleCanvasClick}
              className="max-w-full h-auto mx-auto block"
            />
          </div>

          <div className={`${theme.bg} border ${theme.bgBorder} rounded-lg p-4 mt-2 shadow-sm`}>
            <h3 className={`font-bold ${theme.darkText} mb-3 flex items-center gap-2`}>
              <Type size={18} />
              선택된 단 자동 분석 결과 
              <span className={`text-sm font-normal ${theme.activeText}`}>(위에서 {currentRowIndex + 1}번째 줄)</span>
            </h3>
            
            <div className="flex flex-wrap items-center gap-2">
              {rowInstructions.map((inst, idx) => (
                <div key={idx} className={`flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-md shadow-sm border ${theme.bgBorder} text-sm`}>
                  <span 
                    className="w-4 h-4 rounded-full border border-gray-200 shadow-inner" 
                    style={{ backgroundColor: inst.colorHex }}
                    title={`색상 코드: ${inst.colorHex}`}
                  ></span>
                  <span className="font-bold text-gray-700">{inst.count}칸 <span className="font-normal text-gray-500 text-xs">(코)</span></span>
                </div>
              ))}
            </div>
            
            {rowInstructions.length === 0 && (
              <p className="text-sm text-gray-500">이미지를 클릭하여 분석할 단을 선택해주세요.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// --- Tab 2: Pattern Maker (도안 메이커 & 콧수 자동 계산) ---
const PatternMaker = ({ theme }: { theme: ThemeType }) => {
  const [gridSize, setGridSize] = useState({ width: 15, height: 15 });
  const [grid, setGrid] = useState<string[][]>([]);
  const [selectedColor, setSelectedColor] = useState<string>('#1e3a8a');
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [textInstructions, setTextInstructions] = useState<Array<{rowNum: number, steps: Array<{color: string, count: number}>}>>([]);

  const colors = ['#ffffff', '#1e3a8a', '#94a3b8', '#dc2626', '#16a34a', '#000000'];

  useEffect(() => {
    const newGrid = Array(gridSize.height).fill(null).map(() => Array(gridSize.width).fill('#ffffff'));
    setGrid(newGrid);
  }, [gridSize]);

  useEffect(() => {
    if (!grid || grid.length === 0) return;
    
    const instructions: Array<{rowNum: number, steps: Array<{color: string, count: number}>}> = [];
    for (let r = grid.length - 1; r >= 0; r--) {
      const row = grid[r];
      let rowInst: Array<{color: string, count: number}> = [];
      let currentColor = row[0];
      let count = 0;

      for (let c = 0; c < row.length; c++) {
        if (row[c] === currentColor) {
          count++;
        } else {
          rowInst.push({ color: currentColor, count });
          currentColor = row[c];
          count = 1;
        }
      }
      rowInst.push({ color: currentColor, count });
      instructions.push({ rowNum: grid.length - r, steps: rowInst });
    }
    setTextInstructions(instructions);
  }, [grid]);

  const updateCell = (r: number, c: number) => {
    const newGrid = grid.map((row, rowIndex) => 
      rowIndex === r ? row.map((col, colIndex) => colIndex === c ? selectedColor : col) : row
    );
    setGrid(newGrid);
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">도안 그리기</h2>
        
        <div className="flex gap-2 mb-6">
          {colors.map(color => (
            <button
              key={color}
              onClick={() => setSelectedColor(color)}
              className={`w-8 h-8 rounded-full border-2 ${selectedColor === color ? `${theme.activeBorder} scale-110 shadow-md` : 'border-gray-300'}`}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
          <input 
            type="color" 
            value={selectedColor} 
            onChange={(e) => setSelectedColor(e.target.value)}
            className="w-8 h-8 rounded cursor-pointer border-0 p-0"
            title="사용자 지정 색상"
          />
        </div>

        <div 
          className="border border-gray-300 select-none touch-none inline-block max-w-full overflow-auto bg-gray-50"
          onMouseLeave={() => setIsDrawing(false)}
          onMouseUp={() => setIsDrawing(false)}
        >
          {grid.map((row, r) => (
            <div key={r} className="flex">
              {row.map((cellColor, c) => (
                <div
                  key={`${r}-${c}`}
                  className="w-6 h-6 border-b border-r border-gray-200 cursor-pointer"
                  style={{ backgroundColor: cellColor }}
                  onMouseDown={() => { setIsDrawing(true); updateCell(r, c); }}
                  onMouseEnter={() => { if (isDrawing) updateCell(r, c); }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col max-h-[600px]">
        <h2 className="text-xl font-bold text-gray-800 mb-2 flex items-center gap-2">
          <Type className={`w-5 h-5 ${theme.icon}`} />
          서술형 도안 (자동 카운팅)
        </h2>
        <p className="text-sm text-gray-500 mb-4">그린 도안을 바탕으로 단별 콧수를 자동으로 세어줍니다. (아래에서 위로 읽음)</p>
        
        <div className="flex-1 overflow-y-auto pr-2 space-y-2">
          {textInstructions.map((inst) => (
            <div key={inst.rowNum} className="p-3 bg-gray-50 rounded-lg border border-gray-100 flex flex-wrap items-center gap-2 text-sm">
              <span className="font-bold text-gray-700 w-12">{inst.rowNum}단:</span>
              {inst.steps.map((step, idx) => {
                if (step.color === '#ffffff' && inst.steps.length === 1) return <span key={idx} className="text-gray-400">공백 (안 뜸)</span>;
                return (
                  <span key={idx} className="flex items-center gap-1 bg-white px-2 py-1 rounded shadow-sm border border-gray-200">
                    <span className="w-3 h-3 rounded-full border border-gray-300" style={{ backgroundColor: step.color }}></span>
                    <span className="font-medium text-gray-800">{step.count}코</span>
                  </span>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Tab 3: Photo Converter (사진을 모눈 도안으로) ---
const PhotoConverter = ({ theme }: { theme: ThemeType }) => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [resolution, setResolution] = useState<number>(30);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target && typeof event.target.result === 'string') {
          setImageSrc(event.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (imageSrc && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      if (!ctx) return;

      img.onload = () => {
        const aspect = img.height / img.width;
        const width = resolution;
        const height = Math.round(resolution * aspect);
        
        const offCanvas = document.createElement('canvas');
        offCanvas.width = width;
        offCanvas.height = height;
        const offCtx = offCanvas.getContext('2d');
        if (!offCtx) return;

        offCtx.drawImage(img, 0, 0, width, height);

        canvas.width = 400;
        canvas.height = 400 * aspect;
        
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(offCanvas, 0, 0, width, height, 0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 1;
        const cellWidth = canvas.width / width;
        const cellHeight = canvas.height / height;

        for (let x = 0; x <= width; x++) {
          ctx.beginPath(); ctx.moveTo(x * cellWidth, 0); ctx.lineTo(x * cellWidth, canvas.height); ctx.stroke();
        }
        for (let y = 0; y <= height; y++) {
          ctx.beginPath(); ctx.moveTo(0, y * cellHeight); ctx.lineTo(canvas.width, y * cellHeight); ctx.stroke();
        }
      };
      img.src = imageSrc;
    }
  }, [imageSrc, resolution]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-2xl mx-auto">
      <h2 className="text-xl font-bold text-gray-800 mb-2">사진을 뜨개 도안으로 변환</h2>
      <p className="text-gray-500 text-sm mb-6">원하는 사진을 올려 픽셀 도안(모눈)으로 바꿔보세요.</p>

      {!imageSrc ? (
        <div className="border-2 border-dashed border-gray-300 rounded-lg h-48 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition mb-6">
          <label className="cursor-pointer flex flex-col items-center">
            <Upload className={`w-8 h-8 ${theme.icon} mb-2`} />
            <span className="text-sm font-medium text-gray-700">사진 업로드</span>
            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
          </label>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-lg">
            <label className="text-sm font-medium text-gray-700 whitespace-nowrap">가로 콧수 (해상도): {resolution}코</label>
            <input 
              type="range" 
              min="10" 
              max="100" 
              value={resolution} 
              onChange={(e) => setResolution(Number(e.target.value))}
              className={`w-full ${theme.accent}`}
            />
          </div>
          
          <div className="border border-gray-300 rounded-lg overflow-hidden bg-gray-100 flex justify-center p-4">
            <canvas ref={canvasRef} className="max-w-full shadow-sm bg-white" />
          </div>

          <button onClick={() => setImageSrc(null)} className="w-full py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition">
            다른 사진으로 다시하기
          </button>
        </div>
      )}
    </div>
  );
};

// UI Helper Component
const TabButton = ({ active, onClick, icon, text, theme }: { active: boolean; onClick: () => void; icon: React.ReactNode; text: string; theme: ThemeType }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors
      ${active ? `${theme.bg} ${theme.activeText}` : 'text-gray-600 hover:bg-gray-100'}`}
  >
    {icon}
    <span className="hidden sm:inline">{text}</span>
  </button>
);

export default KnitHelperApp;
