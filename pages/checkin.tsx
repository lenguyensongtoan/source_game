import { useState, useEffect } from 'react';
import Head from 'next/head';
import { Scanner } from '@yudiel/react-qr-scanner';

/**
 * CheckIn page allows attendees to scan their personal QR codes to register
 * their presence at the event. When a code is successfully detected, its
 * value is saved to both component state and localStorage. The list of
 * scanned IDs persists across page reloads and is used later for the Lucky
 * Draw component.
 */
export default function CheckIn() {
  // Array of scanned attendee identifiers
  const [scannedIds, setScannedIds] = useState<string[]>([]);

  // On first render, load any previously stored IDs from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('scannedIds');
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as string[];
          setScannedIds(parsed);
        } catch (error) {
          console.error('Không thể đọc dữ liệu đã lưu:', error);
        }
      }
    }
  }, []);

  /**
   * Callback invoked when the scanner detects one or more barcodes. The
   * library returns an array of detected codes; we take the first result's
   * rawValue as the identifier. If the ID has not been recorded yet, we
   * append it to our list and persist the updated list to localStorage.
   */
  const handleScan = (codes: any[]) => {
    if (!codes || codes.length === 0) return;
    const value = codes[0]?.rawValue;
    if (typeof value === 'string' && value.trim() !== '') {
      setScannedIds((prev) => {
        if (prev.includes(value)) {
          return prev;
        }
        const updated = [...prev, value];
        if (typeof window !== 'undefined') {
          localStorage.setItem('scannedIds', JSON.stringify(updated));
        }
        return updated;
      });
    }
  };

  return (
    <>
      <Head>
        <title>QR Check-in</title>
      </Head>
      <main className="section" style={{ textAlign: 'center' }}>
        <h2>Quét mã QR để check-in</h2>
        <p>Hướng camera vào mã QR của bạn để check-in và nhận quà.</p>
        {/* Scanner component handles camera access and QR detection */}
        <div style={{ maxWidth: '420px', margin: '0 auto' }}>
          <Scanner
            onScan={handleScan}
            onError={(error: unknown) => console.error('Lỗi scanner:', error)}
            styles={{ container: { width: '100%' }, video: { width: '100%' } }}
          />
        </div>
        <div style={{ marginTop: '1rem', textAlign: 'left' }}>
          <h3>Danh sách ID đã check-in:</h3>
          {scannedIds.length === 0 ? (
            <p>Chưa có người check-in.</p>
          ) : (
            <ul>
              {scannedIds.map((id) => (
                <li key={id}>{id}</li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </>
  );
}
