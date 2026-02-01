using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Erp.APIModel.File
{
    public class FileUploadModel
    {
        public string DataId { get; set; }
        public int FileTypeId { get; set; }
        public IFormFile File { get; set; }
        public string CreatedBy { get; set; }
    }
}
