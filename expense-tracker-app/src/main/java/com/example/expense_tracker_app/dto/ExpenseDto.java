
package com.example.expense_tracker_app.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDate;

@Schema(description = "Expense DTO to transfer data between client and server")
public record ExpenseDto(

        Long id,

        @Schema(description = "Expense amount")
        BigDecimal amount,

        @Schema(description = "Expense description")
        String description,

        @Schema(description = "Expense date")
        LocalDate expenseDate,

        @Schema(description = "Expense category")
        CategoryDto categoryDto

) {}
