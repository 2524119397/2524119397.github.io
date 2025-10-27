import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { faUpload, faImage, faFileImage, faSearch, faHistory, faCheck, faTimes, faClock, faRefresh } from 'font-awesome';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

// 定义AI分析结果类型
interface AnalysisResult {
  id: string;
  imageUrl: string;
  timestamp: Date;
  objects: { name: string; confidence: number }[];
  description: string;
  colorPalette: string[];
  sceneType: string;
  status: 'pending' | 'completed' | 'error';
}

export default function Home() {
  const { theme, toggleTheme, isDark } = useTheme();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [activeTab, setActiveTab] = useState<'upload' | 'history'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // 从localStorage加载历史记录
  useState(() => {
    const savedHistory = localStorage.getItem('imageAnalysisHistory');
    if (savedHistory) {
      try {
        const parsedHistory = JSON.parse(savedHistory, (key, value) => {
          if (key === 'timestamp') return new Date(value);
          return value;
        });
        setHistory(parsedHistory);
      } catch (error) {
        console.error('Failed to load history:', error);
      }
    }
  });

  // 处理图片选择
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      toast.error('请选择有效的图片文件');
      return;
    }
    
    // 验证文件大小（限制为10MB）
    if (file.size > 10 * 1024 * 1024) {
      toast.error('图片文件大小不能超过10MB');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImage(event.target?.result as string);
      setAnalysisResult(null);
    };
    reader.readAsDataURL(file);
  };
  
  // 处理拖拽上传
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImage(event.target?.result as string);
        setAnalysisResult(null);
      };
      reader.readAsDataURL(file);
    } else {
      toast.error('请拖放有效的图片文件');
    }
  };
  
  // 模拟AI分析
  const analyzeImage = () => {
    if (!selectedImage) {
      toast.warning('请先上传一张图片');
      return;
    }
    
    setIsAnalyzing(true);
    
    // 模拟分析延迟
    setTimeout(() => {
      const result: AnalysisResult = {
        id: Date.now().toString(),
        imageUrl: selectedImage,
        timestamp: new Date(),
        objects: [
          { name: '人物', confidence: 0.92 },
          { name: '风景', confidence: 0.87 },
          { name: '建筑', confidence: 0.65 }
        ],
        description: '这张图片展示了一处美丽的风景，包含人物和建筑元素，整体色调温暖。',
        colorPalette: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#F9C80E', '#F86624'],
        sceneType: '户外场景',
        status: 'completed'
      };
      
      setAnalysisResult(result);
      setIsAnalyzing(false);
      
      // 保存到历史记录
      const updatedHistory = [result, ...history].slice(0, 10); // 只保留最近10条记录
      setHistory(updatedHistory);
      localStorage.setItem('imageAnalysisHistory', JSON.stringify(updatedHistory));
      
    }, 2000);
  };
  
  // 清除选择的图片
  const clearImage = () => {
    setSelectedImage(null);
    setAnalysisResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  // 重新分析图片
  const reanalyzeImage = () => {
    if (selectedImage) {
      setAnalysisResult(null);
      analyzeImage();
    }
  };
  
  // 从历史记录加载分析
  const loadFromHistory = (item: AnalysisResult) => {
    setSelectedImage(item.imageUrl);
    setAnalysisResult(item);
    setActiveTab('upload');
  };
  
  // 删除历史记录
  const deleteFromHistory = (id: string) => {
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem('imageAnalysisHistory', JSON.stringify(updatedHistory));
    toast.success('历史记录已删除');
  };

  return (
    <div className={cn('min-h-screen flex flex-col', isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900')}>
      {/* 页面头部 */}
      <header className={cn('w-full py-6 px-4 sm:px-6 lg:px-8', isDark ? 'bg-gray-800' : 'bg-white shadow-md')}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center space-x-2"
          >
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <i className="fa fa-search text-white text-xl"></i>
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-600">
              AI图片分析助手
            </h1>
          </motion.div>
          
          <button 
            onClick={toggleTheme}
            className={cn('p-2 rounded-full', isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200')}
          >
            <i className={cn('fa-lg', isDark ? 'fa-sun-o' : 'fa-moon-o')}></i>
          </button>
        </div>
      </header>
      
      {/* 主内容区域 */}
      <main className="flex-1 w-full py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* 标签切换 */}
          <div className="flex mb-8 border-b border-gray-200 dark:border-gray-700">
            <button 
              onClick={() => setActiveTab('upload')}
              className={cn('py-3 px-6 font-medium', 
                activeTab === 'upload' 
                  ? 'border-b-2 border-blue-500 text-blue-500' 
                  : isDark ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
              )}
            >
              上传分析
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={cn('py-3 px-6 font-medium', 
                activeTab === 'history' 
                  ? 'border-b-2 border-blue-500 text-blue-500' 
                  : isDark ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
              )}
            >
              分析历史
            </button>
          </div>
          
          {/* 上传分析面板 */}
          {activeTab === 'upload' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              {/* 图片上传和预览区域 */}
              <div className={cn('rounded-2xl p-6', isDark ? 'bg-gray-800' : 'bg-white shadow-lg')}>
                <h2 className="text-xl font-semibold mb-4">图片上传</h2>
                
                {!selectedImage ? (
                  <div 
                    className={cn('w-full aspect-square border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300',
                      isDark ? 'border-gray-700 hover:border-gray-500' : 'border-gray-300 hover:border-gray-400'
                    )}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                    />
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      transition={{ type: "spring", stiffness: 400, damping: 10 }}
                      className="text-blue-500 mb-3"
                    >
                      <i className="fa fa-upload text-5xl"></i>
                    </motion.div>
                    <p className="text-center">
                      <span className="font-medium block mb-1">点击或拖拽图片到这里</span>
                      <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>支持 JPG, PNG, WEBP 格式，最大 10MB</span>
                    </p>
                    
                    <div className="mt-4 flex space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          fileInputRef.current?.click();
                        }}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center"
                      >
                        <i className="fa fa-file-image mr-2"></i> 选择图片
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="w-full aspect-square rounded-xl overflow-hidden relative">
                    <img 
                      src={selectedImage} 
                      alt="预览图" 
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
                      <button
                        onClick={clearImage}
                        className="text-white hover:text-red-400 transition-colors p-2"
                      >
                        <i className="fa fa-times"></i>
                      </button>
                    </div>
                    
                    <div className="mt-4 flex justify-between">
                      <button
                        onClick={clearImage}
                        className={cn('px-4 py-2 rounded-lg', isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300')}
                      >
                        <i className="fa fa-times mr-2"></i> 清除
                      </button>
                      <button
                        onClick={analyzeImage}
                        disabled={isAnalyzing}
                        className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center"
                      >
                        {isAnalyzing ? (
                          <>
                            <i className="fa fa-spinner fa-spin mr-2"></i> 分析中...
                          </>
                        ) : (
                          <>
                            <i className="fa fa-search mr-2"></i> AI分析
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              {/* 分析结果区域 */}
              <div className={cn('rounded-2xl p-6', isDark ? 'bg-gray-800' : 'bg-white shadow-lg')}>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">分析结果</h2>
                  {analysisResult && (
                    <button
                      onClick={reanalyzeImage}
                      className={cn('p-2 rounded-full', isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300')}
                    >
                      <i className="fa fa-refresh"></i>
                    </button>
                  )}
                </div>
                
                {!selectedImage ? (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-8">
                    <div className={isDark ? 'text-gray-600' : 'text-gray-300'}>
                      <i className="fa fa-image text-8xl mb-4"></i>
                    </div>
                    <h3 className="text-lg font-medium mb-2">还没有上传图片</h3>
                    <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                      请上传一张图片进行AI分析
                    </p>
                  </div>
                ) : isAnalyzing ? (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-8">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      className="text-blue-500 mb-4"
                    >
                      <i className="fa fa-circle-o-notch fa-spin text-6xl"></i>
                    </motion.div>
                    <h3 className="text-lg font-medium mb-2">正在分析图片...</h3>
                    <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                      AI正在识别图片中的内容，请稍候
                    </p>
                  </div>
                ) : analysisResult ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="space-y-6 max-h-[600px] overflow-y-auto"
                  >
                    {/* 分析摘要 */}
                    <div>
                      <h3 className="text-lg font-medium mb-2">图片描述</h3>
                      <p className={isDark ? 'text-gray-300' : 'text-gray-700'}>
                        {analysisResult.description}
                      </p>
                    </div>
                    
                    {/* 场景类型 */}
                    <div>
                      <h3 className="text-lg font-medium mb-2">场景类型</h3>
                      <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full text-sm">
                        {analysisResult.sceneType}
                      </span>
                    </div>
                    
                    {/* 识别物体 */}
                    <div>
                      <h3 className="text-lg font-medium mb-3">识别物体</h3>
                      <div className="space-y-2">
                        {analysisResult.objects.map((obj, index) => (
                          <div key={index} className="flex flex-col">
                            <div className="flex justify-between mb-1">
                              <span>{obj.name}</span>
                              <span className="text-sm font-medium text-blue-500">{Math.round(obj.confidence * 100)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${obj.confidence * 100}%` }}
                                transition={{ duration: 1, delay: index * 0.2 }}
                                className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
                              ></motion.div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* 颜色分析 */}
                    <div>
                      <h3 className="text-lg font-medium mb-3">颜色分析</h3>
                      <div className="flex space-x-2">
                        {analysisResult.colorPalette.map((color, index) => (
                          <motion.div
                            key={index}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 300, damping: 10, delay: 0.5 + index * 0.1 }}
                            className="w-12 h-12 rounded-lg"
                            style={{ backgroundColor: color }}
                            title={color}
                          ></motion.div>
                        ))}
                      </div>
                    </div>
                    
                    {/* 分析时间 */}
                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                      <p className={isDark ? 'text-gray-400' : 'text-gray-500'} text-sm>
                        分析时间: {analysisResult.timestamp.toLocaleString()}
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-8">
                    <div className={isDark ? 'text-gray-600' : 'text-gray-300'}>
                      <i className="fa fa-search text-8xl mb-4"></i>
                    </div>
                    <h3 className="text-lg font-medium mb-2">准备分析</h3>
                    <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                      点击"AI分析"按钮开始分析图片内容
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
          
          {/* 历史记录面板 */}
          {activeTab === 'history' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className={cn('rounded-2xl p-6', isDark ? 'bg-gray-800' : 'bg-white shadow-lg')}
            >
              <h2 className="text-xl font-semibold mb-6 flex items-center">
                <i className="fa fa-history mr-2"></i> 分析历史
              </h2>
              
              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className={isDark ? 'text-gray-600' : 'text-gray-300 mb-4'}>
                    <i className="fa fa-history text-8xl"></i>
                  </div>
                  <h3 className="text-lg font-medium mb-2">暂无历史记录</h3>
                  <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                    分析图片后，历史记录将显示在这里
                  </p>
                  <button
                    onClick={() => setActiveTab('upload')}
                    className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    去上传图片
                  </button>
                </div>
              ) : (
                <div className="space-y-4 max-h-[700px] overflow-y-auto">
                  {history.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className={cn('p-4 rounded-xl border', 
                        isDark 
                          ? 'border-gray-700 hover:border-gray-600' 
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <div className="flex flex-col sm:flex-row gap-4">
                        <div className="w-full sm:w-32 h-24 rounded-lg overflow-hidden flex-shrink-0">
                          <img 
                            src={item.imageUrl} 
                            alt="历史图片" 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-medium truncate">{item.sceneType}</h3>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => loadFromHistory(item)}
                                className={cn('p-1.5 rounded-full', isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100')}
                                title="查看详情"
                              >
                                <i className="fa fa-eye text-blue-500"></i>
                              </button>
                              <button
                                onClick={() => deleteFromHistory(item.id)}
                                className={cn('p-1.5 rounded-full', isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100')}
                                title="删除"
                              >
                                <i className="fa fa-trash text-red-500"></i>
                              </button>
                            </div>
                          </div>
                          
                          <p className={cn('text-sm mb-2 truncate', isDark ? 'text-gray-400' : 'text-gray-600')}>
                            {item.description}
                          </p>
                          
                          <div className="flex flex-wrap gap-1 mb-2">
                            {item.objects.slice(0, 3).map((obj, index) => (
                              <span 
                                key={index} 
                                className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-full"
                              >
                                {obj.name}
                              </span>
                            ))}
                            {item.objects.length > 3 && (
                              <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-full">
                                +{item.objects.length - 3}
                              </span>
                            )}
                          </div>
                          
                          <p className={cn('text-xs', isDark ? 'text-gray-500' : 'text-gray-400')}>
                            {item.timestamp.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </main>
      
      {/* 页脚 */}
      <footer className={cn('w-full py-6 px-4', isDark ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-500 shadow-inner')}>
        <div className="max-w-7xl mx-auto text-center text-sm">
          <p>AI图片分析助手 © {new Date().getFullYear()} | 智能识别，精准分析</p>
        </div>
      </footer>
    </div>
  );
}