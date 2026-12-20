using FUpload_backend;
using FUpload_backend.DTO;
using FUpload_backend.Models;
using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using System.Net;

[Route("api/[controller]")]
[ApiController]
public class FileController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IAmazonS3 _s3;
    private readonly string _bucketName;

    public FileController(
        AppDbContext db,
        IAmazonS3 s3,
        IConfiguration configuration)
    {
        _db = db;
        _s3 = s3;

        _bucketName = configuration["AWS_S3_BUCKET_NAME"]
            ?? throw new InvalidOperationException("Bucket name is missing");
    }

    [HttpPost("FileUpload")]
    public async Task<IActionResult> FileUpload([FromForm] UploadDTO request)
    {
        IFormFile file = request.File;

        if (file == null || file.Length == 0 || file.Length > 500 * 1000 * 1000)
        {
            return BadRequest(new
            {
                message = "Файл превышает заданный лимит в 500 МБ или пустой"
            });
        }

        string fileName = file.FileName;
        long fileWeight = file.Length;

        DateTime createdAt = DateTime.UtcNow;
        DateTime expiredAt = createdAt.AddHours(48);

        byte[] bytes = RandomNumberGenerator.GetBytes(32);
        string token = Convert.ToHexString(bytes);

        string storedName = Guid.NewGuid() + Path.GetExtension(file.FileName);

        await using (var stream = file.OpenReadStream())
        {
            await _s3.PutObjectAsync(new PutObjectRequest
            {
                BucketName = _bucketName,
                Key = storedName,
                InputStream = stream,
                ContentType = "application/octet-stream"
            });
        }

        UploadFiles newUploadFile = new UploadFiles
        {
            FileName = fileName,
            FileWeight = fileWeight,
            Token = token,
            CreatedAt = createdAt,
            ExpiredAt = expiredAt,
            StoredName = storedName
        };

        try
        {
            await _db.AddAsync(newUploadFile);
            await _db.SaveChangesAsync();
        }
        catch
        {
            await _s3.DeleteObjectAsync(_bucketName, storedName);
            throw;
        }

        string? downloadLink = Url.Link(
            "DownloadFile",
            new { token = token }
        );

        return Ok(new
        {
            DownloadUrl = downloadLink,
            Token = token
        });
    }

    [HttpGet("download/{token}", Name = "DownloadFile")]
    public async Task<IActionResult> DownloadFile(string token)
    {
        var file = await _db.UploadFiles
            .FirstOrDefaultAsync(t => t.Token == token);

        if (file == null)
            return NotFound();

        if (file.ExpiredAt <= DateTime.UtcNow)
        {
            await _s3.DeleteObjectAsync(_bucketName, file.StoredName);

            _db.Remove(file);
            await _db.SaveChangesAsync();

            return StatusCode(410);
        }

        try
        {
            var s3Object = await _s3.GetObjectAsync(
                _bucketName,
                file.StoredName
            );

            HttpContext.Response.RegisterForDispose(s3Object);

            return File(
                s3Object.ResponseStream,
                "application/octet-stream",
                file.FileName
            );
        }
        catch (AmazonS3Exception ex) when (
            ex.StatusCode == HttpStatusCode.NotFound ||
            ex.ErrorCode == "NoSuchKey")
        {
            return NotFound();
        }
    }

    [HttpGet("getInfo/{token}")]
    public async Task<IActionResult> GetInfoFile(string token)
    {
        var file = await _db.UploadFiles
            .FirstOrDefaultAsync(t => t.Token == token);

        if (file == null)
            return NotFound();

        if (file.ExpiredAt <= DateTime.UtcNow)
        {
            await _s3.DeleteObjectAsync(_bucketName, file.StoredName);

            _db.Remove(file);
            await _db.SaveChangesAsync();

            return StatusCode(410);
        }

        try
        {
            await _s3.GetObjectMetadataAsync(
                _bucketName,
                file.StoredName
            );
        }
        catch (AmazonS3Exception ex) when (
            ex.StatusCode == HttpStatusCode.NotFound ||
            ex.ErrorCode == "NoSuchKey")
        {
            return NotFound();
        }

        return Ok(new
        {
            ExpiredAt = file.ExpiredAt,
            CreatedAt = file.CreatedAt,
            FileName = file.FileName,
            FileWeight = file.FileWeight
        });
    }
}