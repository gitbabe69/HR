using Helper;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;

namespace ErpSystem
{
    public class SystemEmployee : SystemBase
    {
        public SystemEmployee(SystemDatabase db) : base(db)
        {

        }

        //public DbResponse Save(int id, string name, string EmailAddress)
        //{
        //    var p = new List<SqlParameter>() { new SqlParameter("@id", id), new SqlParameter("@name", name), new SqlParameter("@email",EmailAddress) };
        //    return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Employee_save", p);
        //}
        //public DbResponse Delete(int id)
        //{
        //    var p = new SqlParameter[1];
        //    p[0] = new SqlParameter("@id", id);
        //   return db.ExecuteScalar(CommandType.Text, "Delete from Employee where id = @id", p);
        //}
    }
}
