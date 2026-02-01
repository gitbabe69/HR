using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Hrm.Models
{
    public class EmployeeTraining
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        public string Name { get; set; }
        public string Type { get; set; }
        [NotMapped]
        public string DateFrom { get; set; }
        [NotMapped]
        public string DateTo { get; set; }
        public string Description { get; set; }
        public string Remarks { get; set; }

    }
}
