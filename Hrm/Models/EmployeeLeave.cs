using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class EmployeeLeave
    {
        public int Id { get; set; }
        public int LeaveTypeId { get; set; }
        public decimal Opening { get; set; }
        public decimal Current { get; set; }

    }

    public class ServiceTypeLeave
    {
        public int Id { get; set; }
        public int Count { get; set; }
    }

    public class AssignEmployeeLeave
    {
        public int Id { get; set; }
        public int FiscalYearId { get; set; }
        public int EmployeeId { get; set; }
        public int LeaveTypeId { get; set; }
        public decimal Opening { get; set; }
        public decimal Current { get; set; }
        public decimal Total { get; set; }
    }
}
