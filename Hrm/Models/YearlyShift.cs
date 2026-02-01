using System;
using System.Collections.Generic;
using System.Text;
using Helper;
using System.ComponentModel.DataAnnotations.Schema;

namespace Hrm.Models
{
    public class YearlyShift
    {
        public int Id { get; set; }
        public int FiscalYearId { get; set; }
        public int ShiftId { get; set; }
        [NotMapped]
        public string Start { get; set; }
        [NotMapped]
        public string End { get; set; }
    }
}
