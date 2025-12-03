import { BillingCycle } from "@/lib/constants/billing-cycle.enum";
import { PaginationOptions } from "../paginated.interface";



export interface ICourseFilters extends PaginationOptions<{
    maxPrice?: number, minPrice?: number, priceCurrency?: string,
    billingCycle?: BillingCycle, minRating?: number, minModules?: number, searchCategories?: string,
    selectedCategory?: string
}> { }