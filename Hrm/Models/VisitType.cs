using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class VisitType
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Alias { get; set; }
        public string Remarks { get; set; }
        public int DisplayOrder { get; set; }
    }
}
