using FUpload_backend.DTO;
using FUpload_backend.Models;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Identity.Client;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Security.Cryptography;
using FUpload_backend;
using System.IO;


[Route("api/[controller]")]
[ApiController]
public class FileController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly string _uploadsPath;

    public FileController(AppDbContext db, IConfiguration configuration)
    {
        _db = db;
        var dataDirectory = configuration["RAILWAY_VOLUME_MOUNT_PATH"]
        ?? Directory.GetCurrentDirectory();

        _uploadsPath = Path.Combine(dataDirectory, "uploads");

        Directory.CreateDirectory(_uploadsPath);
    }

    [HttpPost("FileUpload")]
    public async Task<IActionResult> FileUpload([FromForm] UploadDTO request)
    {
        IFormFile file = request.File;

        if (file == null || file.Length == 0 || file.Length > 500*1000*1000)
        {
            return BadRequest(new { message = "Файл привышает заданный лимит в 500мб или пустой" });
        }




        string fileName = file.FileName;
        long fileWeight = file.Length;

        DateTime createdAt = DateTime.UtcNow;
        DateTime expiredAt = createdAt.AddHours(48);

        byte[] bytes = RandomNumberGenerator.GetBytes(32);
        string token = Convert.ToHexString(bytes);

        string FileNameInDirectory = Guid.NewGuid() + Path.GetExtension(file.FileName);

    

       

        string uploadFilesDirectory = Path.Combine(_uploadsPath,FileNameInDirectory);


        await using (var stream = new FileStream(uploadFilesDirectory, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        UploadFiles newUploadFile = new UploadFiles {
            FileName = fileName,
            FileWeight = fileWeight,
            Token = token,
            CreatedAt = createdAt,
            ExpiredAt = expiredAt,
            StoredName = FileNameInDirectory

        };

        Console.WriteLine(token);
        try
        {
            await _db.AddAsync(newUploadFile);
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            Console.WriteLine(ex.InnerException?.Message);
            throw;
        }
        


        string? downloadLink = Url.Link("DownloadFile", new { token = token });



        return Ok( new
        {
            DownloadUrl = downloadLink,
            Token = token,
        });

    }

    private readonly string UploadsPath = Path.Combine(Directory.GetCurrentDirectory(),"uploads");



    [HttpGet("download/{token}", Name ="DownloadFile")]
    public async Task<IActionResult> DownloadFile(string token)
    {
        var file = await _db.UploadFiles.FirstOrDefaultAsync(t => t.Token == token);

        if (file == null)
        {
            return NotFound();
        }


        if (file.ExpiredAt <= DateTime.UtcNow)
        {
            _db.Remove(file);
            await _db.SaveChangesAsync();
            return StatusCode(410);
        }

        string filePath = Path.Combine(_uploadsPath, file.StoredName);

        if (!System.IO.File.Exists(filePath))
        {
            return NotFound();
        }



        return PhysicalFile(filePath,"application/octet-stream",file.FileName);
    }


    [HttpGet("getInfo/{token}")]
    public async Task<IActionResult> GetInfoFile(string token)
    {

        var file = await _db.UploadFiles.FirstOrDefaultAsync(t => t.Token == token);

        if (file == null)
        {
            return NotFound();
        }


        if (file.ExpiredAt <= DateTime.UtcNow)
        {
            _db.Remove(file);
            await _db.SaveChangesAsync();
            return StatusCode(410);
        }

        string filePath = Path.Combine(_uploadsPath, file.StoredName);

        if (!System.IO.File.Exists(filePath))
        {
            return NotFound();
        }

        var expiredAt = file.ExpiredAt;
        var createdAt = file.CreatedAt;
        var fileName = file.FileName;
        var fileWeight = file.FileWeight;

        return Ok(new
        {
            ExpiredAt = expiredAt,
            CreatedAt = createdAt,
            FileName = fileName,
            FileWeight = fileWeight
        });

    }



}