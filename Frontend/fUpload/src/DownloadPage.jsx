import { Link } from "react-router-dom";
import { BoltIcon, FolderIcon } from "./icons";
import "./Design.css";
import { useParams } from "react-router-dom";
import {useState, useEffect} from "react"
import axios from "axios";

const formatFileSize = (value) => {
	if (value === null || value === undefined || value === "") return "Не указано";
	const bytes = Number(value);
	if (!Number.isFinite(bytes) || bytes < 0) return value;
	if (bytes < 1024) return `${bytes} Б`;

	const units = ["КБ", "МБ", "ГБ", "ТБ"];
	let size = bytes / 1024;
	let unitIndex = 0;
	while (size >= 1024 && unitIndex < units.length - 1) {
		size /= 1024;
		unitIndex += 1;
	}
	return `${size.toFixed(1)} ${units[unitIndex]}`;
};

const formatDate = (value) => {
	if (!value) return "Не указано";
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return new Intl.DateTimeFormat("ru-RU", {
		dateStyle: "medium",
		timeStyle: "short",
	}).format(date);
};



export default function DownloadPage() {


const handleDownload = () => {

window.location.href = `https://fupload-production.up.railway.app/api/File/download/${token}`;

}

const [fileName, setFileName] = useState("")
const [fileWeight, setFileWeight] = useState("")
const [expiredAt, setExpiredAt] = useState("")
const [createdAt, setCreatedAt] = useState("")
const { token } = useParams();

useEffect(() =>
{

const getInfo = async () =>
{
    try {
    const response = await axios.get(`https://fupload-production.up.railway.app/api/File/getInfo/${token}`);

    setFileName(response.data.fileName);
    setCreatedAt(response.data.createdAt);
    setExpiredAt(response.data.expiredAt);
    setFileWeight(response.data.fileWeight);

    } catch (error)
    {
        console.log(error)
    }
}
getInfo()

}, [token])


	return (
		<div className="app-shell">
			<div className="ambient ambient-one" />
			<div className="ambient ambient-two" />

			<header className="topbar">
				<Link className="brand" to="/" aria-label="FUpload, на главную">
					<span className="brand-mark"><BoltIcon size={36} /></span>
					<span>FUpload <span className="brand-suffix">pc</span></span>
				</Link>
			</header>

			<main>
				<section className="download-page">
					<div className="download-icon"><FolderIcon size={28} /></div>
					<p className="section-kicker">FUpload · обмен файлами</p>
					<h1>Файл готов к скачиванию</h1>

					<div className="file-details">
						<div className="file-details-heading">
							<span className="file-details-label">Имя файла</span>
							<strong className="file-details-name" title={fileName || undefined}>
								{fileName || "Загружаем данные файла..."}
							</strong>
						</div>
						<dl className="file-metadata">
							<div><dt>Размер</dt><dd>{formatFileSize(fileWeight)}</dd></div>
							<div><dt>Добавлен</dt><dd>{formatDate(createdAt)}</dd></div>
							<div><dt>Доступен до</dt><dd>{formatDate(expiredAt)}</dd></div>
						</dl>
					</div>

					<button className="primary-button download-button" type="button" onClick={handleDownload}>
						Скачать файл
					</button>

					<Link className="text-link" to="/">Вернуться на FUpload</Link>
				</section>
			</main>
		</div>
	);
}