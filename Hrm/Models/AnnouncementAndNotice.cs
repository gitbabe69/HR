using System;
using System.Collections.Generic;
using System.Text;
using System.ComponentModel.DataAnnotations.Schema;

namespace Hrm.Models
{
    public class AnnouncementAndNotice
    {
        public int Id { get; set; }
        [NotMapped]
        public List<int> OfficeId { get; set; }
        [NotMapped]
        public List<int> EmployeeId { get; set; }
        public int Type { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
    }
}
