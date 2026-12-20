using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FUpload_backend.Migrations
{
    /// <inheritdoc />
    public partial class Retoken : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_uploadFiles",
                table: "uploadFiles");

            migrationBuilder.RenameTable(
                name: "uploadFiles",
                newName: "UploadFiles");

            migrationBuilder.AlterColumn<string>(
                name: "Token",
                table: "UploadFiles",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier");

            migrationBuilder.AddPrimaryKey(
                name: "PK_UploadFiles",
                table: "UploadFiles",
                column: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_UploadFiles",
                table: "UploadFiles");

            migrationBuilder.RenameTable(
                name: "UploadFiles",
                newName: "uploadFiles");

            migrationBuilder.AlterColumn<Guid>(
                name: "Token",
                table: "uploadFiles",
                type: "uniqueidentifier",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AddPrimaryKey(
                name: "PK_uploadFiles",
                table: "uploadFiles",
                column: "Id");
        }
    }
}
