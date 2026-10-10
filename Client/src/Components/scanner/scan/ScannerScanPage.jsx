import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
// Remove synchronous import of html5-qrcode to lazy load it instead
import { ScanLine, CheckCircle, XCircle, Search, Ticket } from 'lucide-react';

export const ScannerScanPage = () => {
  const [ticketCode, setTicketCode] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('camera'); // 'camera' or 'manual'

  useEffect(() => {
    let html5QrcodeScanner;
    let isMounted = true;
    
    if (activeTab === 'camera') {
      setCameraLoading(true);

      // Lazy load the heavy camera library only when needed
      import('html5-qrcode').then(({ Html5QrcodeScanner, Html5QrcodeScanType }) => {
        if (!isMounted) return;

        // Delay initialization slightly to let Strict Mode cleanup finish first
        setTimeout(() => {
          if (!isMounted) return;

          const qrRegion = document.getElementById("qr-reader");
          if (qrRegion) {
            qrRegion.innerHTML = "";
          }

          html5QrcodeScanner = new Html5QrcodeScanner(
            "qr-reader",
            { 
              fps: 10, 
              qrbox: { width: 250, height: 250 },
              supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA]
            },
            /* verbose= */ false
          );
          
          html5QrcodeScanner.render(onScanSuccess, onScanFailure);

          // Once render is called, elements are injected. Remove skeleton loader.
          setTimeout(() => {
            if (isMounted) setCameraLoading(false);
          }, 300);

        }, 100);
      }).catch(err => {
        console.error("Failed to lazy load html5-qrcode", err);
        if (isMounted) setCameraLoading(false);
      });
    }
    
    return () => {
      isMounted = false;
      if (html5QrcodeScanner) {
        html5QrcodeScanner.clear().catch(error => {
          console.error("Failed to clear html5QrcodeScanner. ", error);
        });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const lastScannedCodeRef = useRef(null);
  const lastScanTimeRef = useRef(0);

  const onScanSuccess = (decodedText, decodedResult) => {
    // Prevent multiple scans while processing
    if (loading) return;
    
    const now = Date.now();
    // Debounce: ignore if the exact same code is scanned within X seconds (default 3)
    const restSeconds = process.env.REACT_APP_SCAN_REST_SECONDS ? parseInt(process.env.REACT_APP_SCAN_REST_SECONDS, 10) : 3;
    if (lastScannedCodeRef.current === decodedText && (now - lastScanTimeRef.current < restSeconds * 1000)) {
       return;
    }
    
    lastScannedCodeRef.current = decodedText;
    lastScanTimeRef.current = now;
    
    handleScanTicket(decodedText);
  };

  const onScanFailure = (error) => {
    // handle scan failure
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (ticketCode.trim()) {
      handleScanTicket(ticketCode.trim());
    }
  };

  const handleScanTicket = async (code) => {
    setLoading(true);
    setScanResult(null);
    try {
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${baseUrl}/api/scanner/scan-ticket`, 
        { ticketCode: code },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        setScanResult({
          success: true,
          message: response.data.message,
          data: response.data.data
        });
        toast.success(response.data.message);
      }
    } catch (error) {
      console.error("Scan error:", error);
      const errorMessage = error.response?.data?.message || "Failed to scan ticket";
      const errorData = error.response?.data?.data || null;
      
      setScanResult({
        success: false,
        message: errorMessage,
        data: errorData
      });
      toast.error(errorMessage);
    } finally {
      setLoading(false);
      setTicketCode('');
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50/50 p-4 sm:p-6 lg:p-12 font-outfit flex flex-col">
      <div className="max-w-6xl mx-auto w-full">
        {/* Header section */}
        <div className="mb-8 lg:mb-12 text-center lg:text-left">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1F2328] tracking-tight mb-3 flex items-center justify-center lg:justify-start">
            <ScanLine className="w-8 h-8 sm:w-10 sm:h-10 mr-3 text-[#F7A23B]" />
            Scan Tickets
          </h1>
          <p className="text-[#1F2328]/60 text-sm sm:text-base max-w-2xl mx-auto lg:mx-0">
            Point your camera at a ticket QR code or enter it manually to check-in attendees instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Main Scanner Card (Left on Desktop) */}
          <div className="lg:col-span-5 xl:col-span-5 flex flex-col items-center lg:items-start w-full">
            <div className="w-full max-w-[480px] lg:max-w-none bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#1F2328]/5 overflow-hidden flex flex-col mx-auto lg:mx-0">
              {/* Tabs */}
              <div className="flex border-b border-[#1F2328]/5 bg-white relative z-10">
                <button
                  onClick={() => setActiveTab('camera')}
                  className={`flex-1 py-4 px-4 text-sm font-semibold flex items-center justify-center transition-all ${
                    activeTab === 'camera' 
                      ? 'text-[#F7A23B] border-b-2 border-[#F7A23B] bg-[#F7A23B]/5' 
                      : 'text-[#1F2328]/50 hover:text-[#1F2328]/80 hover:bg-gray-50'
                  }`}
                >
                  <ScanLine className="w-4 h-4 mr-2" />
                  Camera
                </button>
                <button
                  onClick={() => setActiveTab('manual')}
                  className={`flex-1 py-4 px-4 text-sm font-semibold flex items-center justify-center transition-all ${
                    activeTab === 'manual' 
                      ? 'text-[#F7A23B] border-b-2 border-[#F7A23B] bg-[#F7A23B]/5' 
                      : 'text-[#1F2328]/50 hover:text-[#1F2328]/80 hover:bg-gray-50'
                  }`}
                >
                  <Search className="w-4 h-4 mr-2" />
                  Manual Entry
                </button>
              </div>

              <div className="p-5 sm:p-6 bg-white flex-1 flex flex-col">
                {/* Camera Tab */}
                <div className={`flex-1 flex flex-col items-center ${activeTab === 'camera' ? 'flex' : 'hidden'}`}>
                  
                  {/* Camera Loader Skeleton */}
                  {cameraLoading && (
                    <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden border-2 border-[#1F2328]/5 bg-gray-50 flex flex-col items-center justify-center animate-pulse mb-4">
                      <div className="w-16 h-16 rounded-2xl bg-gray-200 mb-4 flex items-center justify-center">
                        <ScanLine className="w-8 h-8 text-gray-400" />
                      </div>
                      <div className="h-4 w-32 bg-gray-200 rounded-full"></div>
                      <div className="h-3 w-48 bg-gray-200 rounded-full mt-2"></div>
                    </div>
                  )}

                  <div className={`w-full rounded-2xl overflow-hidden border-2 border-dashed border-[#1F2328]/10 bg-gray-50/50 p-2 relative ${cameraLoading ? 'hidden' : 'block'}`}>
                    <div id="qr-reader" className="w-full text-center [&>div]:!border-none [&_video]:!rounded-xl [&_video]:!object-cover [&_video]:!mb-4 [&_video]:!shadow-sm [&>span]:!hidden [&_select]:!max-w-[250px] [&_select]:!mx-auto [&_select]:!block [&_select]:!p-2 [&_select]:!mb-3 [&_select]:!rounded-lg [&_select]:!border-none [&_select]:!bg-[#1F2328]/5 [&_select]:!text-[#1F2328]/70 [&_select]:!text-xs [&_select]:!font-bold [&_select]:!outline-none [&_select]:!cursor-pointer [&_button]:!max-w-[160px] [&_button]:!mx-auto [&_button]:!px-4 [&_button]:!py-2 [&_button]:!rounded-full [&_button]:!bg-white [&_button]:!border [&_button]:!border-[#1F2328]/10 [&_button]:!text-[#1F2328]/60 hover:[&_button]:!text-[#1F2328] hover:[&_button]:!border-[#1F2328]/30 [&_button]:!font-bold [&_button]:!text-xs [&_button]:!transition-colors [&_button]:!mb-2 [&_a]:!text-[#F7A23B] [&_a]:!font-bold [&_a]:!no-underline hover:[&_a]:!underline [&_a]:!text-sm"></div>
                  </div>
                  
                  {!cameraLoading && (
                    <p className="text-center text-xs font-medium text-[#1F2328]/40 mt-4 uppercase tracking-widest">
                      Camera Active
                    </p>
                  )}
                </div>

                {/* Manual Entry Tab */}
                <form onSubmit={handleManualSubmit} className={`w-full space-y-5 ${activeTab === 'manual' ? 'block' : 'hidden'}`}>
                  <div>
                    <label className="block text-sm font-semibold text-[#1F2328] mb-2">Ticket Code</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Ticket className="h-5 w-5 text-[#1F2328]/40" />
                      </div>
                      <input
                        type="text"
                        className="block w-full pl-11 pr-4 py-3.5 border border-[#1F2328]/10 rounded-xl focus:ring-2 focus:ring-[#F7A23B]/20 focus:border-[#F7A23B] bg-gray-50/50 hover:bg-gray-50 transition-colors uppercase text-[#1F2328] font-mono font-medium outline-none"
                        placeholder="e.g. TKT-2026-1D3B8B4E"
                        value={ticketCode}
                        onChange={(e) => setTicketCode(e.target.value)}
                        disabled={loading}
                        autoComplete="off"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={!ticketCode.trim() || loading}
                    className="w-full bg-[#1F2328] hover:bg-black text-white font-semibold py-3.5 px-4 rounded-xl transition-all disabled:opacity-50 flex justify-center items-center shadow-lg shadow-[#1F2328]/20"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      'Verify Ticket'
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Results Section (Right on Desktop) */}
          <div className="lg:col-span-7 xl:col-span-7 flex flex-col items-center lg:items-start w-full">
            {scanResult ? (
              <div className="w-full max-w-[480px] lg:max-w-full animate-fade-in-up mx-auto lg:mx-0">
                <div className={`p-6 lg:p-8 rounded-3xl border shadow-xl h-full flex flex-col justify-center ${
                  scanResult.success 
                    ? 'bg-gradient-to-br from-green-50 via-white to-white border-green-100 shadow-green-900/5' 
                    : 'bg-gradient-to-br from-red-50 via-white to-white border-red-100 shadow-red-900/5'
                }`}>
                  <div className="flex flex-col lg:flex-row items-center lg:items-start text-center lg:text-left gap-6">
                    <div className={`p-4 rounded-[2rem] flex-shrink-0 ${
                      scanResult.success ? 'bg-green-100 text-green-600 shadow-inner shadow-green-200' : 'bg-red-100 text-red-600 shadow-inner shadow-red-200'
                    }`}>
                      {scanResult.success ? <CheckCircle className="w-10 h-10 lg:w-12 lg:h-12" /> : <XCircle className="w-10 h-10 lg:w-12 lg:h-12" />}
                    </div>
                    
                    <div className="flex-1 min-w-0 w-full">
                      <h3 className={`text-xl lg:text-2xl font-bold tracking-tight mb-2 ${
                        scanResult.success ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {scanResult.message}
                      </h3>
                      <p className="text-sm font-medium text-[#1F2328]/50 mb-6 uppercase tracking-wider">
                        {scanResult.success ? 'Check-in Successful' : 'Action Required'}
                      </p>
                      
                      {scanResult.data && (
                        <div className="space-y-3 lg:space-y-4">
                          {scanResult.data.attendeeName && (
                            <div className="bg-white/80 rounded-2xl p-4 lg:p-5 border border-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <p className="text-xs font-bold text-[#1F2328]/50 uppercase tracking-widest">Attendee</p>
                              <p className="font-extrabold text-[#1F2328] text-lg truncate">{scanResult.data.attendeeName}</p>
                            </div>
                          )}
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4">
                            {scanResult.data.ticketTypeName && (
                              <div className="bg-white/80 rounded-2xl p-4 border border-white shadow-sm">
                                <p className="text-xs font-bold text-[#1F2328]/50 uppercase tracking-widest mb-1.5">Ticket Type</p>
                                <p className="font-bold text-[#1F2328] truncate">{scanResult.data.ticketTypeName}</p>
                              </div>
                            )}
                            {scanResult.data.ticketCode && (
                              <div className="bg-white/80 rounded-2xl p-4 border border-white shadow-sm">
                                <p className="text-xs font-bold text-[#1F2328]/50 uppercase tracking-widest mb-1.5">Ticket ID</p>
                                <p className="font-mono font-bold text-[#1F2328] truncate">{scanResult.data.ticketCode}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="hidden lg:flex w-full max-w-full h-[400px] border-2 border-dashed border-[#1F2328]/10 rounded-3xl items-center justify-center bg-white/40 text-[#1F2328]/30 flex-col transition-all hover:bg-white/60">
                <div className="w-20 h-20 bg-white shadow-sm border border-[#1F2328]/5 rounded-2xl flex items-center justify-center mb-5">
                  <ScanLine className="w-10 h-10 text-[#1F2328]/20" />
                </div>
                <p className="font-bold text-xl text-[#1F2328]/40 tracking-tight">Awaiting Scan</p>
                <p className="text-sm font-medium mt-2 max-w-xs text-center text-[#1F2328]/40">
                  Point the camera at a QR code. The attendee results and status will appear here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
