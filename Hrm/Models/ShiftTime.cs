using System;
using System.Collections.Generic;
using System.Text;
using Helper;
using System.ComponentModel.DataAnnotations.Schema;

namespace Hrm.Models
{
     public class ShiftTime
    {
        public int Id { get; set; }
        [NotMapped]
        public int ShiftId { get; set; }
        public int WeekDay { get; set; }
        public bool IsWeekOff { get; set; }
        public TimeSpan? ShiftStartTime { get; set; }
        public TimeSpan? ShiftEndTime { get; set; }
        public TimeSpan? ShiftLateInAfter { get; set; }
        public TimeSpan? ShiftEarlyOutBefore { get; set; }
    }
}
