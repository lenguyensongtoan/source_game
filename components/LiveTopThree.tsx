import { useEffect, useRef, useState, type SyntheticEvent, type PointerEvent } from 'react';
import Icon from './Icon';
import styles from './LiveTopThree.module.css';

type Point = { x: number; y: number };
type Crop = Point & { width: number; height: number };
type Frame = { width: number; height: number };

function point(event: PointerEvent<HTMLDivElement>): Point {
  const rect = event.currentTarget.getBoundingClientRect();
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  return {
    x: clamp((event.clientX - rect.left) / rect.width),
    y: clamp((event.clientY - rect.top) / rect.height),
  };
}

function selection(a: Point, b: Point): Crop {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(a.x - b.x),
    height: Math.abs(a.y - b.y),
  };
}

function stopTracks(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

function attach(video: HTMLVideoElement | null, stream: MediaStream) {
  if (video && video.srcObject !== stream) video.srcObject = stream;
}

// Coordinates are fractions of the shared tab, independent of the preview size.
function Ranking({ stream, frame, crop }: { stream: MediaStream; frame: Frame; crop: Crop }) {
  const ratio = (frame.width * crop.width) / (frame.height * crop.height);
  return (
    <div className={styles.crop} style={{ aspectRatio: ratio, maxWidth: ratio * 23 + 'svh' }}>
      <video
        ref={(el) => attach(el, stream)}
        autoPlay
        muted
        playsInline
        disablePictureInPicture
        aria-label="Ba vị trí dẫn đầu cuộc đua"
        style={{
          width: 100 / crop.width + '%',
          height: 100 / crop.height + '%',
          left: (-100 * crop.x) / crop.width + '%',
          top: (-100 * crop.y) / crop.height + '%',
        }}
      />
    </div>
  );
}

export default function LiveTopThree({ visible }: { visible: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<Point | null>(null);
  const current = useRef<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [frame, setFrame] = useState<Frame | null>(null);
  const [draft, setDraft] = useState<Crop | null>(null);
  const [crop, setCrop] = useState<Crop | null>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  function stop() {
    stopTracks(current.current);
    current.current = null;
    origin.current = null;
    setStream(null);
    setFrame(null);
    setDraft(null);
    setCrop(null);
    setError('');
    dialog.current?.close();
  }

  function open() {
    setDraft(crop);
    if (!stream) setError('');
    dialog.current?.showModal();
  }

  useEffect(() => () => stopTracks(current.current), []);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (!event.shiftKey || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.key === 'F6') {
        event.preventDefault();
        stop();
      } else if (event.key === 'F4' && visible && !dialog.current?.open) {
        event.preventDefault();
        open();
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  });

  async function share() {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setError('Hãy mở trang bằng Chrome trên máy tính qua localhost hoặc HTTPS.');
      return;
    }
    setError('');
    setPending(true);
    try {
      const options = {
        audio: false,
        video: { displaySurface: 'browser', frameRate: { ideal: 15, max: 24 } },
        selfBrowserSurface: 'exclude',
        monitorTypeSurfaces: 'exclude',
        surfaceSwitching: 'exclude',
      };
      const source = await navigator.mediaDevices.getDisplayMedia(options);
      if (!dialog.current?.open) {
        stopTracks(source);
        return;
      }
      const track = source.getVideoTracks()[0];
      if (track?.getSettings().displaySurface !== 'browser') {
        stopTracks(source);
        setError('Vui lòng chọn riêng thẻ Chrome đang chạy Random Duck Race.');
        return;
      }
      current.current = source;
      track.onended = () => {
        if (current.current === source) stop();
      };
      setStream(source);
    } catch (err) {
      setError(
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Chưa chia sẻ tab. Bạn có thể chọn lại khi sẵn sàng.'
          : 'Không mở được tab game. Kiểm tra quyền chia sẻ màn hình của trình duyệt.',
      );
    } finally {
      setPending(false);
    }
  }

  function measure(event: SyntheticEvent<HTMLVideoElement>) {
    const { videoWidth: width, videoHeight: height } = event.currentTarget;
    if (!width || !height) return;
    if (frame && (frame.width !== width || frame.height !== height)) {
      setCrop(null);
      setDraft(null);
      setError('Kích thước tab đã đổi. Hãy chọn lại vùng Top 3.');
    }
    setFrame({ width, height });
  }

  const ready = frame && draft && draft.width * frame.width >= 32 && draft.height * frame.height >= 24;
  const live = stream && frame && crop;
  return (
    <>
      {visible && (
        <>
          <button
            className={styles.setup}
            onClick={open}
            aria-label="Thiết lập Top 3 đua vịt"
            title="Top 3 đua vịt · Shift + F4"
            aria-haspopup="dialog"
          >
            <Icon name="podium" />
            {stream && !crop && (
              <span className={styles.alert} aria-label="Chọn lại vùng Top 3">
                !
              </span>
            )}
          </button>
          <div className={live ? styles.corner : undefined}>
            <div className={live ? styles.stack : undefined}>
              {stream && frame && crop && (
                <aside className={styles.board} aria-label="Top 3 đua vịt">
                  <button onClick={open} title="Chỉnh vùng hiển thị">
                    <strong>Top 3 đua vịt</strong>
                    <span>Live</span>
                  </button>
                  <Ranking stream={stream} frame={frame} crop={crop} />
                </aside>
              )}
              <div className="event-time">
                <Icon name="time" />
                18:00 – 22:00
              </div>
            </div>
          </div>
        </>
      )}
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="rank-title"
        onClose={() => {
          if (!crop) stop();
        }}
      >
        <h2 id="rank-title">Top 3 đua vịt</h2>
        {!stream ? (
          <>
            <p>
              Mở{' '}
              <a href="https://randomduckrace.com/vi/" target="_blank" rel="noopener noreferrer">
                Random Duck Race ↗
              </a>{' '}
              ở tab riêng. Khi bảng xếp hạng xuất hiện, chọn đúng tab game để chia sẻ.
            </p>
            <p>
              Bạn sẽ thấy trước cả tab để khoanh ba dòng đầu. Hình ảnh chỉ hiển thị trên máy này, không
              thu âm.
            </p>
          </>
        ) : (
          <>
            <p>
              Kéo một khung quanh ba dòng đầu của bảng xếp hạng, gồm cả số hạng và tên. Kéo lại để chỉnh.
            </p>
            <div
              className={styles.preview}
              onPointerDown={(event) => {
                if (event.button !== 0 || !event.isPrimary || !frame) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                origin.current = point(event);
                setDraft(null);
              }}
              onPointerMove={(event) => {
                if (origin.current && event.currentTarget.hasPointerCapture(event.pointerId))
                  setDraft(selection(origin.current, point(event)));
              }}
              onPointerUp={(event) => {
                if (origin.current && event.currentTarget.hasPointerCapture(event.pointerId))
                  setDraft(selection(origin.current, point(event)));
                origin.current = null;
              }}
              onPointerCancel={() => {
                origin.current = null;
              }}
            >
              <video
                ref={(el) => attach(el, stream)}
                aria-label="Xem trước tab đua vịt"
                autoPlay
                playsInline
                muted
                disablePictureInPicture
                onLoadedMetadata={measure}
                onResize={measure}
              />
              {draft && (
                <div
                  className={styles.selection}
                  style={{
                    left: draft.x * 100 + '%',
                    top: draft.y * 100 + '%',
                    width: draft.width * 100 + '%',
                    height: draft.height * 100 + '%',
                  }}
                />
              )}
            </div>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <div className={styles.actions}>
          {stream && <button onClick={stop}>Dừng chia sẻ</button>}
          <button onClick={() => dialog.current?.close()}>Hủy</button>
          {stream ? (
            <button
              className="primary"
              disabled={!ready}
              onClick={() => {
                if (!ready) return;
                setCrop(draft);
                setError('');
                dialog.current?.close();
              }}
            >
              Hiện Top 3
            </button>
          ) : (
            <button className="primary" disabled={pending} onClick={share}>
              Chọn tab game
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}
