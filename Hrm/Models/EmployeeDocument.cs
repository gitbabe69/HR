using Helper;
using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class EmployeeDocument
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        [TitleCase]
        public string Title { get; set; }
        public string FileName { get; set; }
        public string Extension { get; set; }
    }
}
