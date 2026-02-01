using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Erp.APIModel.File
{
    public class FileRecord
    {
        public Guid Id { get; set; }
        public int FileTypeId { get; set; }
        public string DataId { get; set; }
        public string FileName { get; set; }
        public long FileSize { get; set; }
        public string FileMimeType { get; set; }
        public string Location { get; set; }
        public DateTime CreatedDate { get; set; }
        public string CreatedBy { get; set; }
        public string ModifiedBy { get; set; }
        public DateTime? ModifiedDate { get; set; }

        public string FileId
        {
            get
            {
                return Id.ToString();
            }
        }

        public string Icon
        {
            get
            {
                string ext = System.IO.Path.GetExtension(FileName);
                string icon = string.Empty;

                if (new string[] { ".pdf" }.Contains(ext))
                {
                    icon = "icons/pdf_sm.png";
                }
                else if (new string[] { ".jpg,.png,.jpeg,.bmp,.gif" }.Contains(ext))
                {
                    icon = "icons/jpg_sm.png";
                }
                else
                {
                    icon = "icons/doc_sm.png";
                }

                return icon;
            }
        }
    }
}
