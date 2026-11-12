
package com.example.expense_tracker_app.mapper;

import com.example.expense_tracker_app.dto.CategoryDto;
import com.example.expense_tracker_app.dto.ExpenseDto;
import com.example.expense_tracker_app.entity.Category;
import com.example.expense_tracker_app.entity.Expense;

public class ExpenseMapper {

    // DTO to Entity
    public static Expense mapToExpense(ExpenseDto expenseDto) {

        Category category = new Category();
        category.setId(expenseDto.categoryDto().id());

        return new Expense(
                expenseDto.id(),
                expenseDto.amount(),
                expenseDto.description(),
                expenseDto.expenseDate(),
                category
        );
    }

    // Entity to DTO
    public static ExpenseDto mapToExpenseDto(Expense expense) {

        return new ExpenseDto(
                expense.getId(),
                expense.getAmount(),
                expense.getDescription(),
                expense.getExpenseDate(),
                new CategoryDto(
                        expense.getCategory().getId(),
                        expense.getCategory().getName()
                )
        );
    }
}

