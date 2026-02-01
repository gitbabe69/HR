using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Erp.APIModel.File
{
    public class FileUploadResult : FileRecord
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string FileId { get; set; }

        
    }
}
