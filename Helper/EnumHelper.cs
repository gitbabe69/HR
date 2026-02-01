using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Helper
{
    public enum EDataStatus
    {
        Active = 1,
        Deleted = 2,
        Archived= 3
    }

    public enum EApiResult
    {
        None = 0,
        Ok = 200,
        InvalidToken = 2,
        InvalidUser = 3,
        UnknownError = 4,
        FieldValidationError = 5
    }

    public enum EModule
    {
        Admin = 1,
        HRM = 2,
        Hospital = 3,
        Pathology = 4,
        Pharmacy = 5
    }
}
