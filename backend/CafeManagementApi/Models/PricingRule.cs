using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CafeManagementApi.Models
{
    public class PricingRule
    {
        [Key]
        public int Id { get; set; }

        [Range(1, 4)]
        public int NumberOfPlayers { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal HourlyRate { get; set; }
    }
}
