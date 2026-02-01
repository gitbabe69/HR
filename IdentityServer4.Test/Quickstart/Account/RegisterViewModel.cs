using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace IdentityServer4.Test.Quickstart.Account
{
    public class RegisterViewModel
    {
        [Required, MaxLength(256)]
        public string Username { get; set; }

        [Required, DataType(DataType.Password)]
        public string Password { get; set; }

        [DataType(DataType.Password), Compare(nameof(Password))]
        public string ConfirmPassword { get; set; }

        public bool IsEmployee { get; set; }

        public int EmployeeId { get; set; }

        [DisplayName("Name")]
        [Required, MaxLength(256)]
        public string DisplayName { get; set; }

        [Required, EmailAddress]
        public string Email { get; set; }
    }
}
