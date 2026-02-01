using Helper;
using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class DarbandiGroup
    {
        public int Id { get; set; }
        [TitleCase]
        public string Name { get; set; }
        public string Alias { get; set; }
        public int DarbandiServiceId { get; set; }
        public int DisplayOrder { get; set; }
    }
}
