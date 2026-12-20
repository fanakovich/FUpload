namespace FUpload_backend.Models
{
    public class UploadFiles
    {

        public int Id { get; set; }

        public string Token { get; set; }

        public string FileName { get; set; } = string.Empty;

        public string StoredName { get; set; } = string.Empty;

        public long FileWeight { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime ExpiredAt { get; set; }


    }
}
