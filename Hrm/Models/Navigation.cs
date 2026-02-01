using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class Navigation
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public int ParentId { get; set; }
        public string HRef { get; set; }
        public string IconClass { get; set; }
        public string LiClass { get; set; }
        public string DataNav { get; set; }
        public string DataItem { get; set; }
        public string DataParent { get; set; }
        public string PermissionId { get; set; }
    }
}
