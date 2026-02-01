using System.ComponentModel.DataAnnotations;

namespace ErpSystem
{
    public class ChangePassword
    {
        [DataType(DataType.Password)]
        [Display(Name = "Current password")]
        [Required]
        [Helper.IncludeWhitespace]
        public string OldPassword { get; set; }

        [Required]
        [StringLength(100, ErrorMessage = "The {0} must be at least {2} characters long.", MinimumLength = 5)]
        [DataType(DataType.Password)]
        [Display(Name = "New password")]
        [Helper.IncludeWhitespace]
        public string NewPassword { get; set; }

        [DataType(DataType.Password)]
        [Display(Name = "Confirm new password")]
        [Compare("NewPassword", ErrorMessage = "The new password and confirm password not matched.")]
        [Helper.IncludeWhitespace]
        public string ConfirmPassword { get; set; }
    }
}
