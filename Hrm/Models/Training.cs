using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Hrm.Models
{
    public class Training
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Organizer { get; set; }
        [NotMapped]
        public string DateFrom { get; set; }
        [NotMapped]
        public string DateTo { get; set; }
        public string Trainer { get; set; }
        public string Place { get; set; }
        public int DepartmentId { get; set; }
    }
}
