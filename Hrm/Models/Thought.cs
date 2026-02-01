using System;
using System.Collections.Generic;
using System.Text;
using Helper;

namespace Hrm.Models
{
    public class Thought
    {
        public int Id { get; set; }
        [TitleCase]
        public string Title { get; set; }
        public string Description { get; set; }
    }
}
