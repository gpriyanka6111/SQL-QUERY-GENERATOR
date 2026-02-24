package com.example.sqlgen.dto;

import java.util.List;

public class TableDto {
    private String name;
    private List<String> columns;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public List<String> getColumns() {
        return columns;
    }

    public void setColumns(List<String> columns) {
        this.columns = columns;
    }
}