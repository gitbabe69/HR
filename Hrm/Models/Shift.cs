using Helper;
using System;

namespace Hrm.Models
{
    public class Shift
    {
        public int Id { get; set; }
        [TitleCase]
        public string Name { get; set; }
        public int DisplayOrder { get; set; }
        public bool IsMultiDay { get; set; }
        //public TimeSpan Start { get; set; }
        //public TimeSpan End { get; set; }
        //public bool IsRotational { get; set; }
        //public int LateIn { get; set; }
        //public int EarlyOut { get; set; }
        //public string Days { get; set; }
    }
}
