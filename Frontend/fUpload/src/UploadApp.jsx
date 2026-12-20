import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import CloudIllustration from "./CloudIllustration";
import { BoltIcon, FolderIcon, InfinityIcon, LinkIcon, ShieldIcon } from "./icons";
import "./Design.css";
import axios from "axios";

const FEATURES = [
  { icon: BoltIcon, title: "Мгновенная", text: "загрузка" },
  { icon: LinkIcon, title: "Уникальная", text: "ссылка" },
  { icon: ShieldIcon, title: "Надёжное", text: "хранение" },
  { icon: InfinityIcon, title: "Без ограничений", text: "по времени" },
];

const FAQ_ITEMS = [
  ["Это бесплатно?", "Да. Загрузка и получение файлов не требуют оплаты."],
  ["Какие форматы доступны?", "Можно загружать документы, изображения, видео и архивы."],
  ["Есть ли лимит размера?", "В бесплатном режиме доступен объём до 500 МБ на файл."],
  ["Можно ли посмотреть исходный код?", <>Исходный код проекта доступен на <a href="https://github.com/fanakovich" target="_blank" rel="noopener noreferrer">GitHub</a>.</>]
];

const SHUTDOWN_DEADLINE = Date.UTC(2027, 0, 20, 0, 0);

const getCountdown = (deadline) => {
  const totalMinutes = Math.max(0, Math.ceil((deadline - Date.now()) / 60_000));
  return {
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
  };
};

export default function UploadApp() {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [page, setPage] = useState("upload");
  const fileInput = useRef(null);
  const [downloadUrl, setDownloadUrl] = useState("Ссылка не найдена");
  const [countdown, setCountdown] = useState(() => getCountdown(SHUTDOWN_DEADLINE));
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [copyState, setCopyState] = useState("idle");

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setCountdown(getCountdown(SHUTDOWN_DEADLINE));
    }, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const MAX_SIZE_FILE = 500 * 1024 * 1024;

  const selectFile = (files) => {
    const selectedFile = files?.[0];
    if (!selectedFile) return;

    if (selectedFile.size > MAX_SIZE_FILE) {
      setUploadError("Файл не должен превышать 500 МБ.");
      return;
    }

    setFile(selectedFile);
    setUploadError("");
    setUploadProgress(0);
  };

  const handleSendFile = async () => {
    if (!file || isUploading) return;

    const formData = new FormData();
    formData.append("file", file);
    setIsUploading(true);
    setUploadProgress(0);
    setUploadError("");

    try {
      const response = await axios.post("https://fupload-production.up.railway.app/api/File/FileUpload", formData, {
        onUploadProgress: (event) => {
          if (event.total) setUploadProgress(Math.round((event.loaded / event.total) * 100));
        },
      });
      if (!response.data?.token) throw new Error("Сервер не вернул ссылку на файл.");

      setDownloadUrl(`${window.location.origin}/download/${response.data.token}`);
      setCopyState("idle");
      setPage("share");
    } catch (error) {
      setUploadError(error.response?.data?.message || error.message || "Не удалось загрузить файл. Попробуйте ещё раз.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(downloadUrl);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <div className={`app-shell ${page === "upload" ? "home-shell" : ""}`}>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <button className="brand" type="button" onClick={() => setPage("upload")} aria-label="На главную">
          <span className="brand-mark"><BoltIcon size={36} /></span>
          <span>FUpload <span className="brand-suffix">pc</span></span>
        </button>
        

        <button className="files-button" type="button" onClick={() => setPage("faq")}>
          <FolderIcon size={18} />
          <span>FAQ</span>
        </button>
      </header>

      <main>
        <AnimatePresence mode="wait">
          {page === "upload" ? (
            <motion.section
              key="upload"
              className="upload-page"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}  
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
            >
              <CloudIllustration />

              <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.16 }}>
                <span>F</span>Upload
              </motion.h1>

              <motion.p className="tagline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.25 }}>
                Быстрый и удобный обмен файлами
              </motion.p>

              <motion.div
                className={`dropzone ${isDragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
                role="button"
                tabIndex={0}
                aria-label="Выбрать файл для загрузки"
                initial={{ opacity: 0, y: 18, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, delay: 0.28 }}
                onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }}
                onDragOver={(event) => event.preventDefault()}
                onDragLeave={(event) => { event.preventDefault(); setIsDragging(false); }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    fileInput.current?.click();
                  }
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDragging(false);
                  selectFile(event.dataTransfer.files);
                }}
                onClick={(event) => {
                  if (event.target !== fileInput.current) fileInput.current?.click();
                }}
              >
                <input
                  ref={fileInput}
                  type="file"
                  hidden
                  onClick={(event) => event.stopPropagation()}
                  onChange={(event) => {
                    selectFile(event.target.files);
                    event.target.value = "";
                  }}
                />

                <motion.div className="drop-icon" animate={isDragging ? { scale: [1, 1.12, 1] } : {}} transition={{ repeat: isDragging ? Infinity : 0, duration: 1 }}>
                  {file ? <FolderIcon size={28} /> : <p>Пусто</p>}
                </motion.div>

                {file ? (
                  <>
                    <strong className="drop-title">{file.name}</strong>
                    <span className="drop-subtitle">{(file.size / 1024 / 1024).toFixed(1)} МБ · Нажмите для замены</span>
                  </>
                ) : (
                  <>
                    <strong className="drop-title">Перетащите файл сюда</strong>
                    <span className="drop-subtitle">или нажмите, чтобы выбрать</span>
                  </>
                )}
              </motion.div>
                <button className="primary-button upload-button" type="button" onClick={handleSendFile} disabled={!file || isUploading}>
                  {isUploading ? `Загрузка ${uploadProgress}%` : "Загрузить файл"}
                </button>
                <div className="upload-status" aria-live="polite">
                  {isUploading ? (
                    <>
                      <div className="upload-progress" role="progressbar" aria-label="Загрузка файла" aria-valuemin={0} aria-valuemax={100} aria-valuenow={uploadProgress}>
                        <span style={{ width: `${uploadProgress}%` }} />
                      </div>
                      <span>Загружаем файл… {uploadProgress}%</span>
                    </>
                  ) : uploadError ? (
                    <span className="upload-error" role="alert">{uploadError}</span>
                  ) : null}
                </div>
              <motion.div className="upload-meta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.42 }}>
                <span><FolderIcon size={16} /> До 500 МБ</span>
                <i />
                <span>Любые форматы</span>
              </motion.div>

              <motion.div
                className="features"
                initial="hidden"
                animate="visible"
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 0.48 } } }}
              >
                {FEATURES.map(({ icon: Icon, title, text, href }) => (
                  <motion.div className="feature" key={title} variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }} whileHover={{ y: -4 }}>
                    <div className="feature-icon"><Icon /></div>
                    <div><strong>{title}</strong><span>{text}</span><span>{href}</span></div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.section>
          ) : page === "faq" ? (
            <motion.section key="faq" className="faq-page" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35 }}>
              <button className="back-button" type="button" onClick={() => setPage("upload")}>← На главную</button>
              <p className="section-kicker">Помощь</p>
              <h2>Частые вопросы</h2>

              <div className="faq-list">
                {FAQ_ITEMS.map(([question, ...answer], index) => (
                  <motion.details key={question} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * index }}>
                    <summary>{question}<span>+</span></summary>
                    <p>{answer}</p>
                  </motion.details>
                ))}
              </div>
            </motion.section>
          ) : (
            <motion.section key="share" className="share-page" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
              <button className="back-button" type="button" onClick={() => setPage("upload")}>← К загрузке</button>
              <p className="section-kicker">Файл загружен</p>
              <h2>Ссылка готова</h2>
              <p className="share-description">{file?.name}</p>
              <div className="share-link-row">
                <input aria-label="Ссылка на файл" value={downloadUrl} readOnly/>
                <button className="primary-button copy-button" type="button" onClick={handleCopyLink}>
                  {copyState === "copied" ? "Скопировано" : copyState === "error" ? "Не скопировано" : "Копировать"}
                </button>
              </div>
              {copyState === "error" && <p className="share-note" role="status">Выделите ссылку и скопируйте её вручную.</p>}
              
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {page === "upload" && (
        <footer className="site-footer">
          <p>Создано <a href="https://github.com/fanakovich" target="_blank" rel="noopener noreferrer">fanakovich</a> · <a href="https://t.me/backnoise" target="_blank" rel="noopener noreferrer">Telegram @backnoise</a></p>
          <p>{countdown.days || countdown.hours || countdown.minutes ? "Сайт прекратит работу через" : "Сайт прекратил работу"} <strong>{countdown.days} дн. {String(countdown.hours).padStart(2, "0")} ч. {String(countdown.minutes).padStart(2, "0")} мин.</strong></p>
          <p className="footer-note">не фуплоад :(</p>
        </footer>
      )}
    </div>
  );
}
